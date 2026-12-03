import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { In, Repository } from 'typeorm'
import { TimeOff } from '../admin/time-off.entity.js'
import { BusinessesService } from '../businesses/businesses.service.js'
import { CatalogService } from '../catalog/catalog.service.js'
import { MasterScheduleService } from '../catalog/master-schedule.service.js'
import type { Service } from '../catalog/service.entity.js'
import { addDays, businessDateTimeToUtc, toBusinessParts } from '../common/business-time.js'
import { buildSlots, dayLoad, overlaps } from './availability.js'
import { Booking } from './booking.entity.js'
import { ANY_SPECIALIST_ID, BOOKING_DAYS_AHEAD, MAX_EXTRA_SERVICES } from './booking-rules.js'
import type { AvailabilityQuery, DayLoadsQuery } from './bookings.schemas.js'
import {
  mastersForAll,
  noMasterMessage,
  visitBuffer,
  visitCost,
  visitLength,
} from './visit-services.js'

/** Free time: which slots a service has on a day, and the first free time for many places at once. */
@Injectable()
export class AvailabilityService {
  constructor(
    @InjectRepository(Booking) private readonly bookings: Repository<Booking>,
    @InjectRepository(TimeOff) private readonly timeOff: Repository<TimeOff>,
    private readonly catalogService: CatalogService,
    private readonly masterSchedule: MasterScheduleService,
    private readonly businesses: BusinessesService,
  ) {}

  async getAvailability({
    serviceId,
    specialistId,
    date,
    branchId,
    extraServiceIds = [],
  }: Omit<AvailabilityQuery, 'extraServiceIds'> & { extraServiceIds?: string[] }) {
    const now = new Date()
    const request = await this.resolveRequest(
      serviceId,
      specialistId,
      date,
      now,
      null,
      branchId,
      extraServiceIds,
    )
    const slots = await this.buildSlotsFor(request, date, now)

    return { date, slots: slots.map(({ time, isAvailable }) => ({ time, isAvailable })) }
  }

  /**
   * How full each day is for a service and master, for the day cards' load lines: the same slots
   * as `getAvailability`, day by day up to the booking horizon, from a fixed number of queries.
   */
  async getDayLoads({
    serviceId,
    specialistId,
    from,
    days,
    branchId,
    extraServiceIds = [],
  }: Omit<DayLoadsQuery, 'extraServiceIds'> & { extraServiceIds?: string[] }) {
    const now = new Date()
    const today = toBusinessParts(now).dateKey
    const last = addDays(today, BOOKING_DAYS_AHEAD - 1)
    const start = from < today ? today : from
    const dates: string[] = []
    for (let date = start; date <= last && dates.length < days; date = addDays(date, 1)) {
      dates.push(date)
    }
    const first = dates[0]
    const end = dates.at(-1)
    if (!first || !end) return []

    const request = await this.resolveRequest(
      serviceId,
      specialistId,
      first,
      now,
      null,
      branchId,
      extraServiceIds,
    )
    const { businessId } = request.service
    const rangeStart = businessDateTimeToUtc(first, 0)
    const rangeEnd = businessDateTimeToUtc(end, 24 * 60)
    const windows = await this.businesses.getOpeningWindows([businessId], dates)
    const windowOf = (date: string) => windows.get(`${businessId}:${date}`) ?? null
    const [busy, blocked, offHours] = await Promise.all([
      this.busyBookings(request.specialistIds, rangeStart, rangeEnd),
      this.timeOff
        .createQueryBuilder('timeOff')
        .select(['timeOff.specialistId', 'timeOff.startsAt', 'timeOff.endsAt'])
        .where({ specialistId: In(request.specialistIds) })
        .andWhere('timeOff.startsAt < :rangeEnd AND timeOff.endsAt > :rangeStart', {
          rangeStart,
          rangeEnd,
        })
        .getMany(),
      this.masterSchedule.offHoursBusyMany(request.specialistIds, dates, (_id, date) =>
        windowOf(date),
      ),
    ])
    const intervals = [...busy, ...blocked, ...offHours]

    return dates.map((date) => {
      const dayStart = businessDateTimeToUtc(date, 0)
      const dayEnd = businessDateTimeToUtc(date, 24 * 60)
      const slots = buildSlots({
        dateKey: date,
        window: windowOf(date),
        slotMinutes: request.slotMinutes,
        now,
        durationMinutes: request.durationMinutes,
        bufferMinutes: request.bufferMinutes,
        specialistIds: request.specialistIds,
        busy: intervals.filter(
          (interval) => interval.startsAt < dayEnd && interval.endsAt > dayStart,
        ),
      })

      return { date, ...dayLoad(slots) }
    })
  }

  /**
   * The first free time today or tomorrow for each business, for live catalog cards.
   * Uses the business's quickest service with any master - the earliest anyone could come in.
   */
  async findNextFree(slugs: string[]) {
    const rows = (await this.bookings.manager.query(
      `
      SELECT DISTINCT ON (b."slug") b."slug", s."id" AS "serviceId"
      FROM "businesses" b
      JOIN "services" s ON s."business_id" = b."id" AND s."is_active"
      WHERE b."is_published" AND b."slug" = ANY($1)
      ORDER BY b."slug", s."duration_minutes", s."price"
      `,
      [slugs],
    )) as { slug: string; serviceId: string }[]
    const times = await this.firstFreeTimes(rows.map(({ serviceId }) => ({ serviceId })))

    return Object.fromEntries(rows.map(({ slug }, index) => [slug, times[index] ?? null]))
  }

  /**
   * Each active service of a place with its first free time (any master) today or tomorrow, so
   * the booking form's list can say 'Today from 15:30' before a service is picked.
   */
  async findNextFreeByService(slug: string, branchId?: string) {
    const rows = (await this.bookings.manager.query(
      `SELECT s."id" FROM "services" s
       JOIN "businesses" b ON b."id" = s."business_id" AND b."is_published" AND b."slug" = $1
       WHERE s."is_active" LIMIT 60`,
      [slug],
    )) as { id: string }[]
    const times = await this.firstFreeTimes(rows.map(({ id }) => ({ serviceId: id, branchId })))

    return Object.fromEntries(rows.map(({ id }, index) => [id, times[index] ?? null]))
  }

  /**
   * What a booking asks for: its services (the first, then the ones done after it in the same
   * visit), their length and price added up, and the masters who do every one of them.
   */
  async resolveRequest(
    serviceId: string,
    specialistId: string,
    date: string,
    now: Date,
    staffBusinessId: string | null = null,
    branchId?: string,
    extraServiceIds: string[] = [],
  ) {
    const today = toBusinessParts(now).dateKey
    if (date < today || date > addDays(today, BOOKING_DAYS_AHEAD - 1)) {
      throw new BadRequestException(`Bookings are open ${BOOKING_DAYS_AHEAD} days ahead`)
    }

    const service = await this.catalogService.getActiveService(serviceId)
    if (staffBusinessId !== null && service.businessId !== staffBusinessId) {
      throw new NotFoundException('Service not found')
    }
    const extras = await this.resolveExtras(service, extraServiceIds)
    const services = [service, ...extras]
    const business = await this.businesses.findById(service.businessId)
    // Staff can book clients in before the page is published.
    if (!business.isPublished && staffBusinessId === null) {
      throw new BadRequestException('Booking is unavailable right now')
    }
    const offerings = await this.catalogService.getSpecialistsForServices(
      services.map((item) => item.id),
    )
    const offering = mastersForAll(services.map((item) => offerings.get(item.id) ?? []))
    const inBranch = offering.filter(
      (specialist) => !branchId || specialist.branchId === null || specialist.branchId === branchId,
    )
    const specialistIds = (
      specialistId === ANY_SPECIALIST_ID
        ? inBranch
        : offering.filter((specialist) => specialist.id === specialistId)
    ).map((specialist) => specialist.id)
    if (specialistIds.length === 0) {
      throw new BadRequestException(noMasterMessage(specialistId, extras.length > 0))
    }
    const branchOf = (id: string) =>
      offering.find((specialist) => specialist.id === id)?.branchId ?? null

    return {
      service,
      services,
      durationMinutes: visitLength(services),
      bufferMinutes: visitBuffer(services),
      price: visitCost(services),
      specialistIds,
      branchOf,
      slotMinutes: business.slotMinutes,
    }
  }

  /** The services done after the first in one visit: active, of the same place, each once. */
  private async resolveExtras(service: Service, extraServiceIds: string[]) {
    if (extraServiceIds.length === 0) return []
    const ids = [...new Set(extraServiceIds)]
    if (ids.length !== extraServiceIds.length || ids.includes(service.id)) {
      throw new BadRequestException('Each service can be chosen once')
    }
    if (ids.length > MAX_EXTRA_SERVICES) {
      throw new BadRequestException(`Up to ${MAX_EXTRA_SERVICES + 1} services in one visit`)
    }
    const found = await this.catalogService.getActiveServices(ids)
    const byId = new Map(found.map((item) => [item.id, item]))
    return ids.map((id) => {
      const extra = byId.get(id)
      if (!extra || extra.businessId !== service.businessId) {
        throw new NotFoundException('Service not found')
      }
      return extra
    })
  }

  /**
   * The first free time today or tomorrow, with any master, for each request - the same answer
   * as `getAvailability` day by day, but with a fixed number of queries however many requests
   * there are (it used to be about eight per place per day: catalog cards and 'For you' ask for
   * dozens of places at once). A service without masters, or of an unpublished place, gets null.
   */
  private async firstFreeTimes(requests: { serviceId: string; branchId?: string }[]) {
    const none = requests.map(() => null)
    if (requests.length === 0) return none
    const now = new Date()
    const today = toBusinessParts(now).dateKey
    const dates = [today, addDays(today, 1)]

    const services = await this.catalogService.getActiveServices([
      ...new Set(requests.map((request) => request.serviceId)),
    ])
    const serviceById = new Map(services.map((service) => [service.id, service]))
    const [businesses, offerings] = await Promise.all([
      this.businesses.findByIds([...new Set(services.map((service) => service.businessId))]),
      this.catalogService.getSpecialistsForServices(services.map((service) => service.id)),
    ])
    const businessById = new Map(businesses.map((business) => [business.id, business]))
    const plans = requests.map(({ serviceId, branchId }) => {
      const service = serviceById.get(serviceId)
      const business = service && businessById.get(service.businessId)
      if (!service || !business?.isPublished) return null
      const specialistIds = (offerings.get(service.id) ?? [])
        .filter(
          (specialist) =>
            !branchId || specialist.branchId === null || specialist.branchId === branchId,
        )
        .map((specialist) => specialist.id)

      return specialistIds.length > 0 ? { service, business, specialistIds } : null
    })
    const specialistIds = [...new Set(plans.flatMap((plan) => plan?.specialistIds ?? []))]
    if (specialistIds.length === 0) return none

    const businessOf = new Map(
      [...offerings.values()].flat().map((specialist) => [specialist.id, specialist.businessId]),
    )
    const windows = await this.businesses.getOpeningWindows(
      [...new Set(plans.flatMap((plan) => (plan ? [plan.business.id] : [])))],
      dates,
    )
    const rangeStart = businessDateTimeToUtc(today, 0)
    const rangeEnd = businessDateTimeToUtc(dates[1] ?? today, 24 * 60)
    const [busy, blocked, offHours] = await Promise.all([
      this.busyBookings(specialistIds, rangeStart, rangeEnd),
      this.timeOff
        .createQueryBuilder('timeOff')
        .select(['timeOff.specialistId', 'timeOff.startsAt', 'timeOff.endsAt'])
        .where({ specialistId: In(specialistIds) })
        .andWhere('timeOff.startsAt < :rangeEnd AND timeOff.endsAt > :rangeStart', {
          rangeStart,
          rangeEnd,
        })
        .getMany(),
      this.masterSchedule.offHoursBusyMany(
        specialistIds,
        dates,
        (id, date) => windows.get(`${businessOf.get(id)}:${date}`) ?? null,
      ),
    ])
    const intervals = [...busy, ...blocked, ...offHours]

    return plans.map((plan) => {
      if (!plan) return null
      const ids = new Set(plan.specialistIds)
      for (const date of dates) {
        const dayStart = businessDateTimeToUtc(date, 0)
        const dayEnd = businessDateTimeToUtc(date, 24 * 60)
        const free = buildSlots({
          dateKey: date,
          window: windows.get(`${plan.business.id}:${date}`) ?? null,
          slotMinutes: plan.business.slotMinutes,
          now,
          durationMinutes: plan.service.durationMinutes,
          bufferMinutes: plan.service.bufferMinutes,
          specialistIds: plan.specialistIds,
          busy: intervals.filter(
            (interval) =>
              ids.has(interval.specialistId) &&
              interval.startsAt < dayEnd &&
              interval.endsAt > dayStart,
          ),
        }).filter((slot) => slot.isAvailable)
        // The first two: a place card offers them as capsules that open the form on that time.
        const first = free[0]
        if (first)
          return { date, time: first.time, times: free.slice(0, 2).map((slot) => slot.time) }
      }

      return null
    })
  }

  async buildSlotsFor(
    {
      service,
      durationMinutes,
      bufferMinutes = 0,
      specialistIds,
      slotMinutes,
    }: {
      service: Service
      durationMinutes: number
      bufferMinutes?: number
      specialistIds: string[]
      slotMinutes: number
    },
    date: string,
    now: Date,
    /** A booking being moved does not block its own new time. */
    excludeBookingId?: string,
  ) {
    const dayStart = businessDateTimeToUtc(date, 0)
    const dayEnd = businessDateTimeToUtc(date, 24 * 60)
    const busy = await this.busyBookings(specialistIds, dayStart, dayEnd, excludeBookingId)
    const blocked = await this.timeOff
      .createQueryBuilder('timeOff')
      .select(['timeOff.specialistId', 'timeOff.startsAt', 'timeOff.endsAt'])
      .where({ specialistId: In(specialistIds) })
      .andWhere('timeOff.startsAt < :dayEnd AND timeOff.endsAt > :dayStart', { dayStart, dayEnd })
      .getMany()

    const window = await this.businesses.getOpeningWindow(service.businessId, date)
    const offHours = await this.masterSchedule.offHoursBusy(specialistIds, date, window)

    return buildSlots({
      dateKey: date,
      window,
      slotMinutes,
      now,
      durationMinutes,
      bufferMinutes,
      specialistIds,
      busy: [...busy, ...blocked, ...offHours],
    })
  }

  /**
   * Staff book a client in by hand: any start on a 5-minute step, any length. Past closing is
   * allowed (they may stay late, the cabinet warns), the master's time off, leave and own off hours
   * are not, nor another visit or its break. Gives the masters free then, in the asked order, and
   * whether every one of them is off then (rather than busy with someone).
   */
  async staffCandidates({
    businessId,
    specialistIds,
    date,
    startsAt,
    endsAt,
    busyUntil,
  }: {
    businessId: string
    specialistIds: string[]
    date: string
    startsAt: Date
    endsAt: Date
    busyUntil: Date
  }) {
    const window = await this.businesses.getOpeningWindow(businessId, date)
    const [busy, blocked, offHours] = await Promise.all([
      this.busyBookings(specialistIds, startsAt, busyUntil),
      this.timeOff
        .createQueryBuilder('timeOff')
        .select(['timeOff.specialistId', 'timeOff.startsAt', 'timeOff.endsAt'])
        .where({ specialistId: In(specialistIds) })
        .andWhere('timeOff.startsAt < :endsAt AND timeOff.endsAt > :startsAt', {
          startsAt,
          endsAt,
        })
        .getMany(),
      this.masterSchedule.offHoursBusy(specialistIds, date, window),
    ])
    const isOff = (id: string) =>
      [...blocked, ...offHours].some(
        (interval) => interval.specialistId === id && overlaps(startsAt, endsAt, interval),
      )
    const isTaken = (id: string) =>
      busy.some(
        (interval) => interval.specialistId === id && overlaps(startsAt, busyUntil, interval),
      )

    return {
      free: specialistIds.filter((id) => !isOff(id) && !isTaken(id)),
      isAllOff: specialistIds.every(isOff),
    }
  }

  /** Confirmed bookings as busy time: each until its break after the visit is over. */
  async busyBookings(
    specialistIds: string[],
    rangeStart: Date,
    rangeEnd: Date,
    excludeBookingId?: string,
  ) {
    const rows = await this.bookings
      .createQueryBuilder('booking')
      .select(['booking.specialistId', 'booking.startsAt', 'booking.busyUntil'])
      .where({ specialistId: In(specialistIds), status: 'confirmed' })
      .andWhere('booking.startsAt < :rangeEnd AND booking.busyUntil > :rangeStart', {
        rangeStart,
        rangeEnd,
      })
      .andWhere(excludeBookingId ? 'booking.id != :excludeBookingId' : '1=1', { excludeBookingId })
      .getMany()

    return rows.map(({ specialistId, startsAt, busyUntil }) => ({
      specialistId,
      startsAt,
      endsAt: busyUntil,
    }))
  }
}

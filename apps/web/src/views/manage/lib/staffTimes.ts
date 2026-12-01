import { formatClock, parseClock } from '@/entities/business'
import type { AdminBooking, TimeOff } from '@/shared/api/types'

type Window = { opensMinutes: number; closesMinutes: number }

type Span = { from: number; to: number }

type StaffTimesInput = {
  /** The business's hours that day; null = closed (staff may still open for someone). */
  business: Window | null
  /** The master's own working time inside those hours; null = not working, undefined = as the business. */
  master?: Window | null
  isOnLeave?: boolean
  /** That master's visits and closed time that day. */
  bookings: AdminBooking[]
  timeOff: TimeOff[]
  durationMinutes: number
  bufferMinutes: number
  slotMinutes: number
  /** Now, on today: nothing earlier is offered (a walk-in who sat down now is). */
  from: number | null
  /** The time tapped in the calendar: offered even off the grid. */
  wanted?: string | null
}

type StaffTime = { time: string; isAfterHours: boolean }

const DAY_END = 24 * 60
const STEP = 5
// Staff may stay late: the grid runs this long past closing (or over this stretch on a closed day).
const LATE_MINUTES = 120
const CLOSED_DAY: Window = { opensMinutes: 9 * 60, closesMinutes: 21 * 60 }

const overlaps = (from: number, to: number, span: Span) => from < span.to && span.from < to

// Inside the business's hours, the master's own hours, leave and day off are not bookable;
// outside them staff decide (the API says the same: `AvailabilityService.staffCandidates`).
const offSpans = ({ business, master, isOnLeave }: StaffTimesInput): Span[] => {
  if (!business) return []
  const whole = { from: business.opensMinutes, to: business.closesMinutes }
  if (isOnLeave || master === null) return [whole]
  if (!master) return []
  return [
    { from: business.opensMinutes, to: master.opensMinutes },
    { from: master.closesMinutes, to: business.closesMinutes },
  ].filter((span) => span.to > span.from)
}

/**
 * The times staff may start a visit of this length (and break after it) for one master: the
 * place's slot grid, the moment a visit or closed time ends (often off the grid), now and the
 * tapped time - wherever the visit and its break meet no other visit or break and the visit no
 * closed time. Past closing is offered too, marked, as staff may stay late.
 */
const staffStartTimes = (input: StaffTimesInput): StaffTime[] => {
  const { business, bookings, timeOff, durationMinutes, bufferMinutes, slotMinutes, from, wanted } =
    input
  const window = business ?? CLOSED_DAY
  const busy = bookings
    .filter((booking) => booking.status === 'confirmed')
    .map((booking) => {
      const start = parseClock(booking.time)
      return { from: start, to: start + booking.durationMinutes + (booking.bufferMinutes ?? 0) }
    })
  const closed = [
    ...timeOff.map((item) => ({ from: parseClock(item.from), to: parseClock(item.to) })),
    ...offSpans(input),
  ]
  const lastStart = Math.min(DAY_END, window.closesMinutes + LATE_MINUTES) - durationMinutes
  const earliest = from === null ? 0 : Math.floor(from / STEP) * STEP

  const candidates = new Set<number>()
  const step = Math.max(STEP, slotMinutes)
  for (let minutes = window.opensMinutes; minutes <= lastStart; minutes += step) {
    candidates.add(minutes)
  }
  for (const span of [...busy, ...closed]) candidates.add(span.to)
  if (from !== null) candidates.add(earliest)
  if (wanted) candidates.add(parseClock(wanted))

  return [...candidates]
    .filter((start) => start % STEP === 0 && start >= earliest && start <= lastStart)
    .filter((start) => {
      const end = start + durationMinutes
      return (
        !busy.some((span) => overlaps(start, end + bufferMinutes, span)) &&
        !closed.some((span) => overlaps(start, end, span))
      )
    })
    .sort((first, second) => first - second)
    .map((start) => ({
      time: formatClock(start),
      isAfterHours:
        !business ||
        start < business.opensMinutes ||
        start + durationMinutes > business.closesMinutes,
    }))
}

// Lengths staff pick from: the services' own first, then common ones.
const VISIT_LENGTHS = [15, 20, 30, 40, 45, 50, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300, 360]
const BUFFER_LENGTHS = [0, 5, 10, 15, 20, 30, 45, 60]

const lengthChoices = (choices: number[], ...own: number[]) =>
  [...new Set([...own, ...choices])].sort((first, second) => first - second)

export type { StaffTime, StaffTimesInput }
export { BUFFER_LENGTHS, lengthChoices, staffStartTimes, VISIT_LENGTHS }

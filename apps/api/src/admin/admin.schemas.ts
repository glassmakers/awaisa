import { z } from 'zod'
import { createBookingSchema } from '../bookings/bookings.schemas.js'

const DATE_SCHEMA = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD')

const TIME_SCHEMA = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$|^24:00$/, 'Time must be HH:MM')

const scheduleQuerySchema = z.object({ date: DATE_SCHEMA })

const scheduleLoadQuerySchema = z.object({
  from: DATE_SCHEMA,
  days: z.coerce.number().int().min(1).max(42),
})

const createTimeOffSchema = z
  .object({
    specialistId: z.string().trim().min(1).max(64),
    date: DATE_SCHEMA,
    from: TIME_SCHEMA,
    to: TIME_SCHEMA,
    reason: z.string().trim().max(160).default(''),
  })
  .refine((value) => value.from < value.to, {
    message: 'The end must be after the start',
    path: ['to'],
  })

// A booking made by staff for a client: the phone is the client's, so it is required.
// Staff set a visit's length and the break after it by hand (a walk-in, a long colouring):
// minutes on a 5-minute step, like the times they may start at.
const VISIT_MINUTES_SCHEMA = z
  .number()
  .int()
  .min(5)
  .max(12 * 60)
  .multipleOf(5, 'Use a 5-minute step')
const BUFFER_MINUTES_SCHEMA = z.number().int().min(0).max(120).multipleOf(5, 'Use a 5-minute step')

const staffBookingSchema = createBookingSchema.extend({
  phone: z.string().trim().min(1, "Enter the client's phone number").max(32),
  /** The visit's length; the services' own length when left out. */
  durationMinutes: VISIT_MINUTES_SCHEMA.optional(),
  /** The break after it; the services' own when left out. */
  bufferMinutes: BUFFER_MINUTES_SCHEMA.optional(),
})

const moveBookingSchema = z.object({
  date: DATE_SCHEMA,
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be HH:MM'),
  specialistId: z.string().trim().min(1).max(64),
  /** A new length (the lower edge dragged); the visit keeps its own when left out. */
  durationMinutes: VISIT_MINUTES_SCHEMA.optional(),
  bufferMinutes: BUFFER_MINUTES_SCHEMA.optional(),
})

type MoveBookingInput = z.infer<typeof moveBookingSchema>

const outcomeSchema = z.object({
  outcome: z.enum(['arrived', 'no_show']).nullable(),
  paidAmount: z.number().int().min(0).max(10_000_000).nullable().optional(),
  paymentMethod: z
    .enum(['cash', 'card', 'transfer', 'subscription', 'certificate'])
    .nullable()
    .optional(),
  // Loyalty drawn on for an «arrived» visit: each is used at most once per visit.
  subscriptionId: z.uuid().nullable().optional(),
  certificateCode: z.string().trim().max(12).nullable().optional(),
  certificateAmount: z.number().int().min(1).max(10_000_000).nullable().optional(),
  bonusAmount: z.number().int().min(1).max(10_000_000).nullable().optional(),
})

type OutcomeBody = z.infer<typeof outcomeSchema>

const closeDaySchema = z.object({ date: DATE_SCHEMA })

const reopenSchema = z.object({ ids: z.array(z.uuid()).min(1).max(200) })

type CloseDayInput = z.infer<typeof closeDaySchema>
type ReopenInput = z.infer<typeof reopenSchema>

const analyticsQuerySchema = z.object({
  days: z.coerce
    .number()
    .int()
    .refine((value) => [7, 30, 90, 365].includes(value), 'Period: 7, 30, 90 or 365 days')
    .default(30),
})

type AnalyticsQuery = z.infer<typeof analyticsQuerySchema>

// The month's revenue goal in som; null clears it.
const analyticsGoalSchema = z.object({
  goal: z.number().int().min(1000).max(100_000_000).nullable(),
})

type AnalyticsGoalInput = z.infer<typeof analyticsGoalSchema>

const recentBookingsQuerySchema = z.object({ since: z.iso.datetime({ offset: true }) })

type RecentBookingsQuery = z.infer<typeof recentBookingsQuerySchema>

type StaffBookingInput = z.infer<typeof staffBookingSchema>

type ScheduleQuery = z.infer<typeof scheduleQuerySchema>

type ScheduleLoadQuery = z.infer<typeof scheduleLoadQuerySchema>

type CreateTimeOffInput = z.infer<typeof createTimeOffSchema>

export type {
  ScheduleLoadQuery,
  AnalyticsGoalInput,
  AnalyticsQuery,
  CloseDayInput,
  ReopenInput,
  OutcomeBody,
  CreateTimeOffInput,
  MoveBookingInput,
  RecentBookingsQuery,
  ScheduleQuery,
  StaffBookingInput,
}
export {
  analyticsGoalSchema,
  analyticsQuerySchema,
  closeDaySchema,
  reopenSchema,
  outcomeSchema,
  createTimeOffSchema,
  moveBookingSchema,
  recentBookingsQuerySchema,
  scheduleLoadQuerySchema,
  scheduleQuerySchema,
  staffBookingSchema,
}

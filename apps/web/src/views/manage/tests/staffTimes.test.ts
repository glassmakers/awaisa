import { describe, expect, it } from 'vitest'
import { lengthChoices, staffStartTimes, VISIT_LENGTHS } from '@/views/manage/lib/staffTimes'
import { booking, DAY, timeOff } from '@/widgets/DayCalendar/tests/fixtures'

const base = {
  business: DAY,
  bookings: [],
  timeOff: [],
  durationMinutes: 60,
  bufferMinutes: 0,
  slotMinutes: 30,
  from: null,
}

const times = (input: Partial<Parameters<typeof staffStartTimes>[0]>) =>
  staffStartTimes({ ...base, ...input }).map((item) => item.time)

describe('staffStartTimes', () => {
  it('offers the moment a longer visit ends, off the grid', () => {
    const offered = times({ bookings: [booking('12:00', 70)] })

    expect(offered).toContain('13:10')
    expect(offered).not.toContain('12:30')
    expect(offered).not.toContain('11:30')
  })

  it('keeps the break after a visit and after the new one free', () => {
    const offered = times({
      bookings: [booking('12:00', 60, { bufferMinutes: 15 })],
      bufferMinutes: 10,
    })

    expect(offered).not.toContain('13:00')
    expect(offered).toContain('13:15')
    // 10:30–11:30 and its 10-minute break end before noon; 11:00 would run into the visit.
    expect(offered).toContain('10:30')
    expect(offered).not.toContain('11:00')
  })

  it('marks times past closing instead of hiding them', () => {
    const late = staffStartTimes({ ...base }).filter((item) => item.isAfterHours)

    expect(late[0]?.time).toBe('19:30')
    expect(late.at(-1)?.time).toBe('21:00')
  })

  it('never offers closed time or the master off hours inside the business day', () => {
    const offered = times({
      timeOff: [timeOff('14:00', '15:00')],
      master: { opensMinutes: 12 * 60, closesMinutes: 20 * 60 },
    })

    expect(offered).not.toContain('11:00')
    expect(offered).not.toContain('13:30')
    expect(offered).toContain('15:00')
    expect(times({ master: null }).every((time) => time >= '20:00')).toBe(true)
  })

  it('starts from now on today, rounded down to 5 minutes, and keeps the tapped time', () => {
    const offered = times({ from: 13 * 60 + 7, wanted: '16:45' })

    expect(offered[0]).toBe('13:05')
    expect(offered).toContain('16:45')
  })

  it('lists the services own length among the usual ones once', () => {
    expect(lengthChoices(VISIT_LENGTHS, 70, 60)).toContain(70)
    expect(lengthChoices([30, 60], 60)).toEqual([30, 60])
  })
})

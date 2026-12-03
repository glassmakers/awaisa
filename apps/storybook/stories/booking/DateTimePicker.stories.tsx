import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { type ComponentProps, useState } from 'react'
import type { BookingDay } from '@/entities/booking/lib/bookingUtils'
import { DateTimePicker } from '@/entities/booking/ui/DateTimePicker/DateTimePicker'
import { BUSY_TIMES, daySlots, figma } from '../fixtures'

// A fortnight from Thursday 3 December: today, then a closed Monday.
const DAYS: BookingDay[] = Array.from({ length: 14 }, (_, index) => {
  const day = 3 + index
  return {
    key: `2026-12-${String(day).padStart(2, '0')}`,
    dayOfMonth: day,
    isToday: index === 0,
    isClosed: index === 4 || index === 11,
  }
})

type Props = ComponentProps<typeof DateTimePicker>

// The form's own state, so days and times can be picked in the story.
const Picker = (props: Props) => {
  const [dayKey, setDayKey] = useState(props.dayKey)
  const [time, setTime] = useState(props.time)
  return (
    <DateTimePicker
      {...props}
      dayKey={dayKey}
      time={time}
      onDayChange={setDayKey}
      onTimeChange={setTime}
    />
  )
}

// Figma «Day card» (State=Default/Selected/Today/Off) over the times.
const meta = {
  title: 'Booking/DateTimePicker (Day card)',
  component: DateTimePicker,
  render: (args) => <Picker {...args} />,
  args: {
    days: DAYS,
    dayKey: '2026-12-04',
    slots: daySlots(BUSY_TIMES),
    time: null,
    isSpecialistSelected: true,
    isLoading: false,
    error: null,
    onRetry: () => undefined,
    onDayChange: () => undefined,
    onTimeChange: () => undefined,
    view: 'ruler',
    durationMinutes: 45,
  },
  parameters: { design: figma('47:248') },
} satisfies Meta<typeof DateTimePicker>

export default meta
type Story = StoryObj<typeof meta>

/** A later day chosen: today is red, closed days are off, the chosen one filled. */
export const DayCards: Story = {}

export const DaySelectedToday: Story = {
  name: 'Day card · State=Today, selected',
  args: { dayKey: '2026-12-03' },
  parameters: { design: figma('47:233') },
}

export const TimeGrid: Story = {
  name: 'Times as capsules (reschedule sheet)',
  args: { view: 'grid' },
}

export const FullDay: Story = {
  name: 'A day with nothing free',
  args: { slots: daySlots(daySlots().map((slot) => slot.time)) },
}

export const Loading: Story = {
  args: { isLoading: true, slots: [] },
}

export const LoadError: Story = {
  name: 'Times failed to load',
  args: { error: 'Не получилось загрузить время' },
}

export const NoMasterYet: Story = {
  name: 'Before a master is chosen',
  args: { isSpecialistSelected: false },
}

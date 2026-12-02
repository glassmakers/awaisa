import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { type ComponentProps, useState } from 'react'
import { TimeRuler } from '@/entities/booking/ui/DateTimePicker/TimeRuler'
import { BUSY_TIMES, daySlots, figma } from '../fixtures'

const Ruler = (props: ComponentProps<typeof TimeRuler>) => {
  const [time, setTime] = useState(props.time)
  return <TimeRuler {...props} time={time} onPick={setTime} />
}

// Figma «Time ruler» (6. Запись · время).
const meta = {
  title: 'Booking/TimeRuler (Time ruler)',
  component: TimeRuler,
  render: (args) => <Ruler {...args} />,
  args: {
    slots: daySlots(BUSY_TIMES),
    time: null,
    durationMinutes: 45,
    onPick: () => undefined,
  },
  parameters: { design: figma('28:87') },
} satisfies Meta<typeof TimeRuler>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TimeChosen: Story = {
  args: { time: '13:30' },
}

export const AllFree: Story = {
  name: 'A free day',
  args: { slots: daySlots() },
}

export const AnotherDayLoading: Story = {
  name: 'Another day loading (dimmed, still)',
  args: { isPending: true },
}

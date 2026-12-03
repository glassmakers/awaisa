import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { type ComponentProps, useState } from 'react'
import { ANY_SPECIALIST_ID } from '@/entities/booking/config/bookingConstants'
import { MasterPicker } from '@/views/booking/ui/MasterPicker/MasterPicker'
import { figma, SPECIALISTS } from '../fixtures'

const Picker = (props: ComponentProps<typeof MasterPicker>) => {
  const [value, setValue] = useState(props.value)
  return <MasterPicker {...props} value={value} onChange={setValue} />
}

// The masters step: «Любой» first (Figma «Avatar · Any»), then the masters' picture cards.
const meta = {
  title: 'Booking/MasterPicker',
  component: MasterPicker,
  render: (args) => <Picker {...args} />,
  args: { specialists: SPECIALISTS, value: null, onChange: () => undefined },
  parameters: { design: figma('59:1410') },
} satisfies Meta<typeof MasterPicker>

export default meta
type Story = StoryObj<typeof meta>

export const NoneChosen: Story = {}

export const MasterChosen: Story = {
  args: { value: SPECIALISTS[0]?.id ?? null },
}

export const AnyChosen: Story = {
  name: 'Any specialist chosen',
  args: { value: ANY_SPECIALIST_ID },
}

export const OneMaster: Story = {
  args: { specialists: SPECIALISTS.slice(0, 1) },
}

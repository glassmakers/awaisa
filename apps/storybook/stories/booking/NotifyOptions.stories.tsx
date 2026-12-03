import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { type ComponentProps, useState } from 'react'
import { NotifyOptions } from '@/views/booking/ui/NotifyOptions/NotifyOptions'
import { figma } from '../fixtures'

const Options = (props: ComponentProps<typeof NotifyOptions>) => {
  const [sms, setSms] = useState(props.smsConfirmation)
  const [reminder, setReminder] = useState(props.reminderMinutes)
  return (
    <NotifyOptions
      {...props}
      smsConfirmation={sms}
      onSmsConfirmationChange={setSms}
      reminderMinutes={reminder}
      onReminderChange={setReminder}
    />
  )
}

// The form's SMS group: one folded line, then Figma «List row» rows (Size=Single / Double).
const meta = {
  title: 'Booking/NotifyOptions (List row)',
  component: NotifyOptions,
  render: (args) => <Options {...args} />,
  args: {
    phone: '+996555123456',
    smsConfirmation: true,
    onSmsConfirmationChange: () => undefined,
    reminderMinutes: 120,
    onReminderChange: () => undefined,
  },
  parameters: { design: figma('5:36') },
} satisfies Meta<typeof NotifyOptions>

export default meta
type Story = StoryObj<typeof meta>

export const Folded: Story = {}

const open: Story['play'] = async ({ canvasElement }) => {
  canvasElement.querySelector('details')?.setAttribute('open', '')
}

export const Open: Story = {
  name: 'Open · List row Size=Double (with the number) and Single',
  play: open,
  parameters: { design: figma('5:18') },
}

export const NoSmsNoReminder: Story = {
  name: 'Open · nothing sent',
  args: { smsConfirmation: false, reminderMinutes: null, phone: null },
  play: open,
  parameters: { design: figma('5:2') },
}

import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Ticket } from '@/entities/booking/ui/Ticket/Ticket'
import { BOOKING, figma } from '../fixtures'

// Figma «Pass» (5. Запись · талон и стопка): the e-ticket a booking turns into.
const meta = {
  title: 'Booking/Ticket (Pass)',
  component: Ticket,
  args: { booking: BOOKING },
  parameters: { design: figma('34:184') },
} satisfies Meta<typeof Ticket>

export default meta
type Story = StoryObj<typeof meta>

export const Booked: Story = {}

export const Draft: Story = {
  args: {
    booking: { ...BOOKING, id: 'draft', date: '', time: '', specialistName: '' },
    isDraft: true,
  },
}

export const WithDiscount: Story = {
  args: { booking: { ...BOOKING, discount: { title: '−20% по будням', amount: 180 } } },
}

export const DepositPaid: Story = {
  args: { booking: { ...BOOKING, payment: { status: 'paid', amount: 300, dueAt: null } } },
}

export const Cancelled: Story = {
  args: { booking: { ...BOOKING, status: 'cancelled' } },
}

export const Interactive: Story = {
  args: { onOpen: () => undefined },
}

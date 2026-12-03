import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Ticket } from '@/entities/booking/ui/Ticket/Ticket'
import { BookingSummary } from '@/views/booking/ui/BookingSummary/BookingSummary'
import { BOOKING, BUSINESS, figma, SERVICES } from '../fixtures'

const service = SERVICES[0]

// Figma «Booking bar»: the phone's action bar at the sheet's foot (and the desktop card).
const meta = {
  title: 'Booking/BookingSummary (Booking bar)',
  component: BookingSummary,
  args: {
    variant: 'bar',
    service,
    specialistLabel: 'Азамат',
    dayKey: null,
    time: null,
    firstIncompleteStep: 'specialist',
    isSubmitting: false,
    errorMessage: null,
    onSubmit: () => undefined,
    place: { name: BUSINESS.name, coverUrl: null },
    choice: 'Мужская стрижка',
  },
  parameters: { layout: 'fullscreen', design: figma('29:190') },
} satisfies Meta<typeof BookingSummary>

export default meta
type Story = StoryObj<typeof meta>

export const NothingChosen: Story = {
  args: { service: undefined, firstIncompleteStep: 'service', choice: '' },
}

export const StepsRemain: Story = {}

export const ContactsLeft: Story = {
  args: {
    firstIncompleteStep: 'contacts',
    dayKey: '2026-12-05',
    time: '14:30',
    choice: 'Мужская стрижка · Азамат · сб, 5 дек., 14:30',
  },
}

export const Ready: Story = {
  args: {
    firstIncompleteStep: null,
    dayKey: '2026-12-05',
    time: '14:30',
    masterShort: 'Азамат',
    address: BUSINESS.address,
  },
}

export const ReadyWithDiscount: Story = {
  args: {
    ...Ready.args,
    quote: {
      price: 900,
      total: 720,
      discount: { promotionId: 'promo', title: 'Будни', percent: 20, amount: 180 },
    },
  },
}

export const ReadyWithDeposit: Story = {
  args: { ...Ready.args, service: service && { ...service, deposit: 300 } },
}

export const Submitting: Story = {
  args: { ...Ready.args, isSubmitting: true },
}

export const SubmitError: Story = {
  args: { ...Ready.args, errorMessage: 'Это время только что заняли' },
}

export const DesktopCard: Story = {
  name: 'Card (from 1024px)',
  args: {
    ...Ready.args,
    variant: 'card',
    ticket: <Ticket booking={BOOKING} isDraft />,
  },
  parameters: { layout: 'padded' },
  globals: { viewport: { value: 'desktop', isRotated: false } },
}

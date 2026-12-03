import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { PlaceReviews } from '@/views/booking/ui/PlaceReviews/PlaceReviews'
import { BUSINESS, figma, REVIEWS, reviewSummary, SERVICES } from '../fixtures'
import { mockApi } from '../mockApi'

const reviewsPath = `/businesses/${BUSINESS.slug}/reviews`

// Figma «Review thread»: the reviews under the booking form, three and the rest behind a fade.
const meta = {
  title: 'Review/PlaceReviews (Review thread)',
  component: PlaceReviews,
  args: { slug: BUSINESS.slug, businessName: BUSINESS.name, service: SERVICES[0] ?? null },
  beforeEach: mockApi({ [reviewsPath]: reviewSummary(REVIEWS) }),
  parameters: { design: figma('33:170') },
} satisfies Meta<typeof PlaceReviews>

export default meta
type Story = StoryObj<typeof meta>

export const ThreeAndMore: Story = {}

export const Opened: Story = {
  name: 'Opened in place',
  play: async ({ canvasElement }) => {
    const find = () =>
      [...canvasElement.querySelectorAll('button')].find((button) =>
        /ещё|more|дагы/i.test(button.textContent ?? ''),
      )
    for (let tries = 0; tries < 50 && !find(); tries += 1) {
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
    find()?.click()
  },
}

export const ThreeOnly: Story = {
  name: 'Three or fewer (no fade)',
  beforeEach: mockApi({ [reviewsPath]: reviewSummary(REVIEWS.slice(0, 3)) }),
}

export const PlaceWide: Story = {
  name: 'No service chosen (the place’s reviews)',
  args: { service: null },
}

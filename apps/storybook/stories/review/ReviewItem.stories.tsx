import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { ReviewItem } from '@/entities/review/ui/ReviewItem'
import { BUSINESS, face, figma, REVIEWS, review } from '../fixtures'

// Figma «Review item» (7. Отзывы). An item is a row of a thread, so it sits in a list.
const meta = {
  title: 'Review/ReviewItem (Review item)',
  component: ReviewItem,
  args: {
    review: REVIEWS[1] ?? review('r', 'Бакыт Т.', 5, 'Отлично'),
    businessName: BUSINESS.name,
  },
  decorators: [
    (Story) => (
      <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        <Story />
      </ul>
    ),
  ],
  parameters: { design: figma('33:151') },
} satisfies Meta<typeof ReviewItem>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithReply: Story = {
  args: { review: REVIEWS[0] ?? review('r', 'Нурлан А.', 5, 'Отлично') },
}

export const WithFace: Story = {
  args: {
    review: review('rf', 'Айгуль С.', 5, 'Очень довольна, спасибо Азамату.', {
      authorAvatarUrl: face('#f1c7a4', '#3b2414', '#e8def8'),
    }),
  },
}

export const TopClient: Story = {
  name: 'Top client (wreath)',
  args: { review: review('rr', 'Нурлан А.', 5, 'Хожу третий год.', { authorRank: 1 }) },
}

export const RatingOnly: Story = {
  name: 'Stars without words',
  args: { review: review('rs', 'Тилек Ж.', 4, '') },
}

export const LowRating: Story = {
  args: { review: review('rl', 'Алмаз С.', 2, 'Опоздали на 20 минут, стрижка неровная.') },
}

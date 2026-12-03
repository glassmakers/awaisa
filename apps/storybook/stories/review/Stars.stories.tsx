import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Stars } from '@/entities/review/ui/Stars'
import { figma } from '../fixtures'

// Figma «Stars» (Rating=1…5).
const meta = {
  title: 'Review/Stars',
  component: Stars,
  args: { rating: 5 },
  parameters: { design: figma('33:150') },
} satisfies Meta<typeof Stars>

export default meta
type Story = StoryObj<typeof meta>

export const Rating5: Story = { name: 'Rating=5', parameters: { design: figma('33:139') } }
export const Rating4: Story = {
  name: 'Rating=4',
  args: { rating: 4 },
  parameters: { design: figma('33:128') },
}
export const Rating3: Story = {
  name: 'Rating=3',
  args: { rating: 3 },
  parameters: { design: figma('33:117') },
}
export const Rating2: Story = {
  name: 'Rating=2',
  args: { rating: 2 },
  parameters: { design: figma('33:106') },
}
export const Rating1: Story = {
  name: 'Rating=1',
  args: { rating: 1 },
  parameters: { design: figma('33:95') },
}

import { Select } from '@awaisa/ui/Select'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { figma } from '../fixtures'

const REMINDERS = [
  { value: '60', label: 'За час' },
  { value: '120', label: 'За 2 часа' },
  { value: '1440', label: 'За день' },
  { value: 'off', label: 'Не напоминать' },
]

const meta = {
  title: 'Kit/Select',
  component: Select<string>,
  args: { items: REMINDERS, defaultValue: '120', 'aria-label': 'Когда напомнить' },
  parameters: { design: figma('92:248') },
} satisfies Meta<typeof Select<string>>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Plain: Story = { name: 'variant=plain (Settings row)', args: { variant: 'plain' } }
export const Placeholder: Story = { args: { defaultValue: undefined, placeholder: 'Выберите' } }

export const Open: Story = {
  name: 'Open (the options list)',
  parameters: { design: figma('95:287') },
  play: async ({ canvasElement }) => {
    canvasElement.querySelector<HTMLElement>('[role="combobox"], button')?.click()
  },
}

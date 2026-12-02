import { Switch } from '@awaisa/ui/Switch'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { figma } from '../fixtures'

// Figma «Switch» (State=On / Off).
const meta = {
  title: 'Kit/Switch',
  component: Switch,
  args: { 'aria-label': 'SMS с подтверждением' },
  parameters: { design: figma('19:45') },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const On: Story = {
  name: 'State=On',
  args: { defaultChecked: true },
  parameters: { design: figma('19:41') },
}
export const Off: Story = { name: 'State=Off', parameters: { design: figma('19:43') } }
export const Disabled: Story = { args: { disabled: true, defaultChecked: true } }

import { Toggle, ToggleGroup } from '@awaisa/ui/ToggleGroup'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { figma } from '../fixtures'

const TIMES = ['10:00', '10:30', '11:00', '13:30', '14:00', '15:30', '17:00', '18:30']

const meta = {
  title: 'Kit/Toggle',
  component: ToggleGroup,
  args: { layout: 'wrap', defaultValue: ['13:30'] },
  render: (args) => (
    <ToggleGroup {...args} aria-label='Время'>
      {TIMES.map((time) => (
        <Toggle key={time} value={time} disabled={time === '11:00'}>
          {time}
        </Toggle>
      ))}
    </ToggleGroup>
  ),
  parameters: { design: figma('94:252') },
} satisfies Meta<typeof ToggleGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Wrap: Story = {}
export const Scroll: Story = { args: { layout: 'scroll' } }
export const Grid: Story = { args: { layout: 'grid' } }

export const Small: Story = {
  render: (args) => (
    <ToggleGroup {...args} aria-label='Дни'>
      {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day) => (
        <Toggle key={day} value={day} size='sm'>
          {day}
        </Toggle>
      ))}
    </ToggleGroup>
  ),
  args: { defaultValue: ['Пн', 'Ср'], multiple: true },
}

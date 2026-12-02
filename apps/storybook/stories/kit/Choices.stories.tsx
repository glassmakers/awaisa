import { Checkbox } from '@awaisa/ui/Checkbox'
import { Radio, RadioGroup } from '@awaisa/ui/Radio'
import { RadioCard } from '@awaisa/ui/RadioCard'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { figma } from '../fixtures'

const meta = {
  title: 'Kit/Choices',
  component: Checkbox,
  parameters: { design: figma('94:215') },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Checkboxes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16 }}>
      <Checkbox aria-label='Не выбран' />
      <Checkbox aria-label='Выбран' defaultChecked />
      <Checkbox aria-label='Частично' indeterminate />
      <Checkbox aria-label='Недоступен' disabled />
    </div>
  ),
}

export const RadioStack: Story = {
  parameters: { design: figma('94:220') },
  render: () => (
    <RadioGroup defaultValue='card' aria-label='Способ'>
      <Radio value='cash'>Наличные</Radio>
      <Radio value='card'>Карта</Radio>
      <Radio value='transfer'>Перевод</Radio>
    </RadioGroup>
  ),
}

export const RadioInset: Story = {
  name: 'RadioGroup variant=inset (Settings list)',
  parameters: { design: figma('94:298') },
  render: () => (
    <RadioGroup variant='inset' defaultValue='center' aria-label='Филиал'>
      <Radio value='center'>Центр</Radio>
      <Radio value='south'>Асанбай</Radio>
    </RadioGroup>
  ),
}

export const RadioCards: Story = {
  parameters: { design: figma('94:297') },
  render: () => (
    <RadioGroup defaultValue='barber' aria-label='Вид'>
      <RadioCard value='barber' title='Барбершоп' description='Стрижка, борода' />
      <RadioCard value='nails' title='Ногти' description='Маникюр, педикюр' />
    </RadioGroup>
  ),
}

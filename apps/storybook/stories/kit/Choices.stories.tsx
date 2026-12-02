import { Checkbox } from '@awaisa/ui/Checkbox'
import { Radio, RadioGroup } from '@awaisa/ui/Radio'
import { RadioCard } from '@awaisa/ui/RadioCard'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'

const meta = {
  title: 'Kit/Choices',
  component: Checkbox,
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
  render: () => (
    <RadioGroup variant='inset' defaultValue='center' aria-label='Филиал'>
      <Radio value='center'>Центр</Radio>
      <Radio value='south'>Асанбай</Radio>
    </RadioGroup>
  ),
}

export const RadioCards: Story = {
  render: () => (
    <RadioGroup defaultValue='barber' aria-label='Вид'>
      <RadioCard value='barber' title='Барбершоп' description='Стрижка, борода' />
      <RadioCard value='nails' title='Ногти' description='Маникюр, педикюр' />
    </RadioGroup>
  ),
}

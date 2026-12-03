import { Button } from '@awaisa/ui/Button'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { figma } from '../fixtures'

// Figma «Kit/Button» (Variant × Size), section «8. Кит · кнопки и поля».
const meta = {
  title: 'Kit/Button',
  component: Button,
  args: { children: 'Записаться', variant: 'primary', size: 'md' },
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'outline', 'ghost', 'danger', 'link', 'contrast'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  parameters: { design: figma('90:328') },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {
  name: 'Variant=Primary, Size=lg',
  args: { size: 'lg', fullWidth: true },
  parameters: { design: figma('90:252') },
}

export const Tonal: Story = {
  name: 'Variant=Secondary, Size=lg',
  args: { variant: 'secondary', size: 'lg', fullWidth: true },
  parameters: { design: figma('90:264') },
}

export const Tinted: Story = {
  name: 'Variant=Outline, Size=lg',
  args: { variant: 'outline', size: 'lg', fullWidth: true },
  parameters: { design: figma('90:276') },
}

export const Ghost: Story = { args: { variant: 'ghost' }, parameters: { design: figma('90:284') } }
export const Danger: Story = {
  args: { variant: 'danger', children: 'Отменить запись' },
  parameters: { design: figma('90:296') },
}
export const Link: Story = {
  args: { variant: 'link', children: 'Все услуги' },
  parameters: { design: figma('90:320') },
}
export const Contrast: Story = {
  args: { variant: 'contrast' },
  parameters: { design: figma('90:308') },
}
export const Disabled: Story = { args: { disabled: true } }

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
      <Button {...args} size='sm' />
      <Button {...args} size='md' />
      <Button {...args} size='lg' />
    </div>
  ),
}

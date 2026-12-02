import { Button } from '@awaisa/ui/Button'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { figma } from '../fixtures'

// Figma «Button/Large» (Style=Primary / Tonal / Tinted) and the kit's other variants.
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
  parameters: { design: figma('5:61') },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {
  name: 'Style=Primary',
  args: { size: 'lg', fullWidth: true },
  parameters: { design: figma('5:57') },
}

export const Tonal: Story = {
  name: 'Style=Tonal (secondary)',
  args: { variant: 'secondary', size: 'lg', fullWidth: true },
  parameters: { design: figma('5:59') },
}

export const Tinted: Story = {
  name: 'Style=Tinted (outline)',
  args: { variant: 'outline', size: 'lg', fullWidth: true },
  parameters: { design: figma('36:784') },
}

export const Ghost: Story = { args: { variant: 'ghost' } }
export const Danger: Story = { args: { variant: 'danger', children: 'Отменить запись' } }
export const Link: Story = { args: { variant: 'link', children: 'Все услуги' } }
export const Contrast: Story = { args: { variant: 'contrast' } }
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

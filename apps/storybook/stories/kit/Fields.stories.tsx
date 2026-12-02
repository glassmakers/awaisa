import { Field } from '@awaisa/ui/Field'
import { Input } from '@awaisa/ui/Input'
import { OtpField } from '@awaisa/ui/OtpField'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { useState } from 'react'
import { figma } from '../fixtures'

const meta = {
  title: 'Kit/Fields',
  component: Field,
  parameters: { design: figma('92:268') },
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Field label='Имя' description='Как к вам обращаться'>
      <Input placeholder='Айбек' />
    </Field>
  ),
}

export const WithError: Story = {
  render: () => (
    <Field label='Телефон' error='Введите номер полностью' invalid>
      <Input defaultValue='+996 555 12' inputMode='tel' />
    </Field>
  ),
}

export const Plain: Story = {
  name: 'variant=plain (Settings row)',
  render: () => <Input variant='plain' defaultValue='Айбек' aria-label='Имя' />,
}

const Otp = ({ isInvalid = false }: { isInvalid?: boolean }) => {
  const [value, setValue] = useState(isInvalid ? '123456' : '12')
  return (
    <OtpField
      aria-label='Код из Telegram'
      value={value}
      onValueChange={setValue}
      isInvalid={isInvalid}
    />
  )
}

export const Code: Story = {
  name: 'OtpField',
  render: () => <Otp />,
  parameters: { design: figma('92:299') },
}
export const CodeInvalid: Story = {
  name: 'OtpField · invalid',
  render: () => <Otp isInvalid />,
  parameters: { design: figma('92:286') },
}

import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { type ComponentProps, useState } from 'react'
import { ServicePicker } from '@/views/booking/ui/ServicePicker/ServicePicker'
import { BUSINESS, CATEGORIES, figma, SERVICE_PHOTOS, SERVICES } from '../fixtures'

const Picker = (props: ComponentProps<typeof ServicePicker>) => {
  const [value, setValue] = useState(props.value)
  const [chosenIds, setChosenIds] = useState(props.chosenIds)
  return (
    <ServicePicker
      {...props}
      value={value}
      chosenIds={chosenIds}
      onChange={(id) => {
        setValue(id)
        setChosenIds(
          (ids) => ids && (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]),
        )
      }}
    />
  )
}

const SOON: Record<string, string> = {
  'svc-haircut': 'Сегодня с 15:30',
  'svc-beard': 'Завтра с 10:00',
}

// Figma «Service tile»: the services as 3:4 picture cards two a row, chips over them.
const meta = {
  title: 'Booking/ServicePicker (Service tile)',
  component: ServicePicker,
  render: (args) => <Picker {...args} />,
  args: {
    services: SERVICES,
    categories: CATEGORIES,
    value: null,
    onChange: () => undefined,
    photos: SERVICE_PHOTOS,
    coverUrl: null,
    businessName: BUSINESS.name,
    soonLabel: (id) => SOON[id] ?? null,
  },
  parameters: { design: figma('30:142') },
} satisfies Meta<typeof ServicePicker>

export default meta
type Story = StoryObj<typeof meta>

export const NoneChosen: Story = {}

export const Chosen: Story = {
  args: { value: 'svc-haircut' },
}

export const VisitServices: Story = {
  name: 'Several services in one visit (checkboxes)',
  args: { value: 'svc-haircut', chosenIds: ['svc-haircut', 'svc-beard'] },
}

export const OneCategory: Story = {
  name: 'One category (no chips)',
  args: { categories: CATEGORIES.slice(0, 1), services: SERVICES.slice(0, 3) },
}

export const NoPictures: Story = {
  name: 'No pictures (the place’s tint)',
  args: { photos: {} },
}

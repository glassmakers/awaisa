import { Button } from '@awaisa/ui/Button'
import { Popover } from '@awaisa/ui/Popover'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { type ComponentProps, useState } from 'react'
import { figma } from '../fixtures'

const Anchored = (props: Partial<ComponentProps<typeof Popover>>) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null)
  const [isOpen, setIsOpen] = useState(true)
  return (
    <div style={{ minHeight: 260, paddingTop: props.side === 'top' ? 180 : 0 }}>
      <Button ref={setAnchor} variant='secondary' size='sm' onClick={() => setIsOpen(true)}>
        14:30 · Тимур А.
      </Button>
      <Popover
        open={isOpen && Boolean(anchor)}
        onOpenChange={setIsOpen}
        anchor={anchor}
        label='Запись'
        side={props.side ?? 'bottom'}
      >
        <div style={{ padding: 16, width: 240 }}>
          <strong>Тимур А.</strong>
          <p style={{ margin: '4px 0 0', color: 'var(--color-muted-foreground)' }}>
            Мужская стрижка · Азамат
          </p>
        </div>
      </Popover>
    </div>
  )
}

// The cabinet's visit inspector: anchored to a card, an arrow to it, no backdrop.
const meta = {
  title: 'Kit/Popover',
  component: Popover,
  render: (args) => <Anchored side={args.side} />,
  args: {
    open: true,
    onOpenChange: () => undefined,
    anchor: null,
    label: 'Запись',
    children: null,
  },
  parameters: { design: figma('96:259') },
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Bottom: Story = { args: { side: 'bottom' }, parameters: { design: figma('96:239') } }
export const Top: Story = { args: { side: 'top' }, parameters: { design: figma('96:244') } }
export const Right: Story = { args: { side: 'right' }, parameters: { design: figma('96:249') } }

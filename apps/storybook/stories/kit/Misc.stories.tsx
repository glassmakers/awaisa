import { Avatar } from '@awaisa/ui/Avatar'
import { Button } from '@awaisa/ui/Button'
import { ContextMenu } from '@awaisa/ui/ContextMenu'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@awaisa/ui/Dialog'
import { MenuItem } from '@awaisa/ui/Menu'
import { Skeleton } from '@awaisa/ui/Skeleton'
import { useToast } from '@awaisa/ui/Toast'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { face, figma } from '../fixtures'

const meta = {
  title: 'Kit/More',
  component: Avatar,
  args: { name: 'Азамат' },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

export const Avatars: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
      <Avatar name='Азамат' size='sm' />
      <Avatar name='Азамат' size='md' src={face('#e0b48a', '#2c1b10', '#d9e4f5')} />
      <Avatar name='Мээрим' size='lg' />
      <Avatar name='Эрлан' size='xl' src={face('#c99470', '#111', '#f3e1c7')} />
    </div>
  ),
  parameters: { design: figma('94:265') },
}

export const Skeletons: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8 }}>
      <Skeleton style={{ height: 22, width: '60%' }} />
      <Skeleton style={{ height: 16, width: '90%' }} />
      <Skeleton style={{ height: 160 }} />
    </div>
  ),
}

export const Sheet: Story = {
  name: 'Dialog variant=sheet',
  parameters: { design: figma('96:274') },
  render: () => (
    <Dialog defaultOpen>
      <DialogContent variant='sheet'>
        <DialogTitle>Ваша запись</DialogTitle>
        <DialogDescription>Мужская стрижка · Азамат · сб, 5 дек., 14:30</DialogDescription>
      </DialogContent>
    </Dialog>
  ),
}

const ToastButtons = () => {
  const toast = useToast()
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Button size='sm' onClick={() => toast.show({ title: 'Вы записаны', type: 'success' })}>
        Успех
      </Button>
      <Button
        size='sm'
        variant='secondary'
        onClick={() =>
          toast.show({
            title: 'Запись отменена',
            type: 'info',
            action: { label: 'Вернуть', onClick: () => undefined },
          })
        }
      >
        С «Вернуть»
      </Button>
      <Button
        size='sm'
        variant='danger'
        onClick={() => toast.show({ title: 'Это время уже заняли', type: 'error' })}
      >
        Ошибка
      </Button>
    </div>
  )
}

export const Toasts: Story = {
  render: () => <ToastButtons />,
  parameters: { design: figma('95:350') },
}

export const RightClickMenu: Story = {
  name: 'ContextMenu (right click)',
  parameters: { design: figma('95:276') },
  render: () => (
    <ContextMenu
      menu={
        <>
          <MenuItem>Открыть запись</MenuItem>
          <MenuItem variant='danger'>Отменить запись</MenuItem>
        </>
      }
    >
      <div style={{ padding: 24, borderRadius: 12, background: 'var(--color-surface)' }}>
        Нажмите правой кнопкой
      </div>
    </ContextMenu>
  ),
}

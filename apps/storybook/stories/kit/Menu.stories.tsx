import { Menu, MenuGroup, MenuItem, MenuSeparator, MenuSubmenu } from '@awaisa/ui/Menu'
import { CalendarBlank, DotsThree, Flag, NavigationArrow, XCircle } from '@phosphor-icons/react/ssr'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { figma } from '../fixtures'

const openMenu: StoryObj['play'] = async ({ canvasElement }) => {
  canvasElement.querySelector<HTMLElement>('button')?.click()
}

// Figma «Menu» (4. Списки и меню).
const meta = {
  title: 'Kit/Menu',
  component: Menu,
  args: {
    label: 'Ещё',
    align: 'start',
    trigger: <DotsThree size={22} />,
    children: (
      <>
        <MenuItem icon={<NavigationArrow />}>Маршрут</MenuItem>
        <MenuItem icon={<CalendarBlank />}>В календарь</MenuItem>
        <MenuSeparator />
        <MenuItem icon={<XCircle />} variant='danger'>
          Отменить запись
        </MenuItem>
      </>
    ),
  },
  decorators: [
    (Story) => (
      <div style={{ minHeight: 260 }}>
        <Story />
      </div>
    ),
  ],
  parameters: { design: figma('95:258') },
} satisfies Meta<typeof Menu>

export default meta
type Story = StoryObj<typeof meta>

export const Closed: Story = {}
export const Open: Story = { play: openMenu }

export const WithGroupAndSubmenu: Story = {
  args: {
    children: (
      <>
        <MenuItem>Поделиться</MenuItem>
        <MenuSubmenu label='Пожаловаться' icon={<Flag />}>
          <MenuGroup label='Пожаловаться'>
            <MenuItem>Спам</MenuItem>
            <MenuItem>Оскорбление</MenuItem>
          </MenuGroup>
        </MenuSubmenu>
      </>
    ),
  },
  play: openMenu,
}

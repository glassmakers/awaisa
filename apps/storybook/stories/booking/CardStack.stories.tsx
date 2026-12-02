import { UsersThree } from '@phosphor-icons/react/ssr'
import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { PersonAvatar, pickTint } from '@/entities/business'
import pageStyles from '@/views/booking/BookingPage.module.css'
import { CardStack, type StackCardProps } from '@/views/booking/ui/CardStack/CardStack'
import { BUSINESS, figma, PHOTOS, SPECIALISTS } from '../fixtures'

// What the booking form puts on the cards (BookingPage.tsx builds the same ones): the service with
// its picture, the master's face, the time on a calendar leaf, the contacts.
const tone = pickTint(BUSINESS.name)
const master = SPECIALISTS[0]

const SERVICE: StackCardProps = {
  id: 'service',
  title: 'Услуга',
  tone,
  media: <img src={PHOTOS.haircut} alt='' className={pageStyles.stackThumb} />,
  primary: 'Мужская стрижка',
  secondary: '45 мин · 900 сом',
  trailing: '900 сом',
}

const MASTER: StackCardProps = {
  id: 'specialist',
  title: 'Мастер',
  tone,
  media: (
    <PersonAvatar
      name={master?.name ?? ''}
      src={master?.photoUrl ?? undefined}
      size='md'
      className={pageStyles.stackFace}
    />
  ),
  primary: master?.name ?? '',
  secondary: '★ 4,9 · Барбер',
}

const ANY_MASTER: StackCardProps = {
  ...MASTER,
  media: (
    <span className={pageStyles.stackFace} data-any=''>
      <UsersThree />
    </span>
  ),
  primary: 'Любой мастер',
  secondary: 'кто свободен',
}

const TIME: StackCardProps = {
  id: 'datetime',
  title: 'Дата и время',
  tone,
  media: (
    <span className={pageStyles.stackLeaf}>
      <span className={pageStyles.stackLeafMonth}>дек.</span>
      <span className={pageStyles.stackLeafDay}>5</span>
    </span>
  ),
  primary: '14:30–15:15',
  secondary: 'суббота, 5 декабря',
}

const CONTACTS: StackCardProps = {
  id: 'contacts',
  title: 'Контакты',
  tone,
  media: <PersonAvatar name='Айбек' size='md' className={pageStyles.stackFace} />,
  primary: 'Айбек',
  secondary: '+996 555 123 456',
}

// Figma «Ticket stack» (Count=2/3/4), «Ticket» (Content=Service/Master/Time); the folded cards
// peek out as «Ticket strip» (27:52).
const meta = {
  title: 'Booking/CardStack (Ticket stack)',
  component: CardStack,
  args: { cards: [SERVICE, MASTER], onEdit: () => undefined, onStartOver: () => undefined },
  parameters: { design: figma('27:154') },
} satisfies Meta<typeof CardStack>

export default meta
type Story = StoryObj<typeof meta>

export const TicketService: Story = {
  name: 'Ticket · Content=Service',
  args: { cards: [SERVICE] },
  parameters: { design: figma('27:12') },
}

export const TicketMaster: Story = {
  name: 'Ticket · Content=Master',
  args: { cards: [MASTER] },
  parameters: { design: figma('27:24') },
}

export const TicketAnyMaster: Story = {
  name: 'Ticket · Content=Master (any)',
  args: { cards: [ANY_MASTER] },
  parameters: { design: figma('27:24') },
}

export const TicketTime: Story = {
  name: 'Ticket · Content=Time',
  args: { cards: [TIME] },
  parameters: { design: figma('27:36') },
}

export const Count2: Story = {
  name: 'Ticket stack · Count=2',
  args: { cards: [SERVICE, MASTER] },
  parameters: { design: figma('27:58') },
}

export const Count3: Story = {
  name: 'Ticket stack · Count=3',
  args: { cards: [SERVICE, MASTER, TIME] },
  parameters: { design: figma('27:83') },
}

export const Count4: Story = {
  name: 'Ticket stack · Count=4',
  args: { cards: [SERVICE, MASTER, TIME, CONTACTS] },
  parameters: { design: figma('27:115') },
}

export const WithOffer: Story = {
  name: 'Ticket stack · one more service offered',
  args: {
    cards: [SERVICE],
    offer: { name: 'Оформление бороды', price: '600 сом', onAdd: () => undefined },
  },
  parameters: { design: figma('27:154') },
}

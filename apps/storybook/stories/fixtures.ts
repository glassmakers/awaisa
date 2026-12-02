import type {
  Booking,
  Category,
  Review,
  ReviewSummary,
  Service,
  Specialist,
  TimeSlot,
} from '@/shared/api/types'

// Demo data for the stories: fixed dates and pictures drawn here (no network), so a story looks
// the same on every machine and in CI's screenshots.

const FIGMA_FILE = 'https://www.figma.com/design/eCm9Pv8AEFhvJ0YABLBetv/Awaisa-Booking'

/** `parameters.design` for a node of «Awaisa Booking» (`27:12` or `27-12`). */
const figma = (nodeId: string) => ({
  type: 'figma' as const,
  url: `${FIGMA_FILE}?node-id=${nodeId.replace(':', '-')}`,
})

const svg = (body: string, width = 300, height = 400) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${body}</svg>`,
  )}`

/** A soft two-colour picture standing in for a work photo. */
const photo = (from: string, to: string) =>
  svg(
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="300" height="400" fill="url(#g)"/><circle cx="210" cy="120" r="70" fill="#fff" fill-opacity=".18"/><circle cx="90" cy="300" r="110" fill="#000" fill-opacity=".08"/>`,
  )

/** A face standing in for a master's portrait. */
const face = (skin: string, hair: string, background: string) =>
  svg(
    `<rect width="300" height="400" fill="${background}"/><ellipse cx="150" cy="420" rx="140" ry="120" fill="${hair}" fill-opacity=".85"/><circle cx="150" cy="170" r="86" fill="${hair}"/><ellipse cx="150" cy="190" rx="66" ry="78" fill="${skin}"/>`,
  )

const PHOTOS = {
  haircut: photo('#3a3a3c', '#8e8e93'),
  beard: photo('#4b3621', '#c69c6d'),
  styling: photo('#5e5ce6', '#bf5af2'),
  colour: photo('#ff9f0a', '#ff375f'),
}

const BUSINESS = {
  slug: 'old-school',
  name: 'Old School',
  address: 'ул. Киевская, 95',
  phone: '+996555123456',
  mapUrl: 'https://2gis.kg/bishkek',
}

const CATEGORIES: Category[] = [
  { id: 'cat-hair', name: 'Стрижки' },
  { id: 'cat-beard', name: 'Борода' },
]

const service = (
  id: string,
  name: string,
  price: number,
  durationMinutes: number,
  categoryId: string,
  isPopular = false,
): Service => ({
  id,
  categoryId,
  name,
  description: '',
  price,
  durationMinutes,
  isPopular,
})

const SERVICES: Service[] = [
  service('svc-haircut', 'Мужская стрижка', 900, 45, 'cat-hair', true),
  service('svc-fade', 'Стрижка фейд', 1200, 60, 'cat-hair'),
  service('svc-kids', 'Детская стрижка', 700, 30, 'cat-hair'),
  service('svc-beard', 'Оформление бороды', 600, 30, 'cat-beard'),
  service('svc-royal', 'Королевское бритьё', 1000, 45, 'cat-beard'),
]

const SERVICE_PHOTOS: Record<string, string> = {
  'svc-haircut': PHOTOS.haircut,
  'svc-fade': PHOTOS.styling,
  'svc-beard': PHOTOS.beard,
}

const specialist = (
  id: string,
  name: string,
  role: string,
  rating: number | null,
  photoUrl: string | null,
): Specialist => ({
  id,
  name,
  role,
  rating,
  photoUrl,
  serviceIds: SERVICES.map((item) => item.id),
})

const SPECIALISTS: Specialist[] = [
  specialist('sp-azamat', 'Азамат', 'Барбер', 4.9, face('#e0b48a', '#2c1b10', '#d9e4f5')),
  specialist('sp-erlan', 'Эрлан', 'Старший барбер', 4.7, face('#c99470', '#111', '#f3e1c7')),
  specialist('sp-timur', 'Тимур', 'Барбер', null, null),
  specialist('sp-meerim', 'Мээрим', 'Стилист', 4.5, face('#f1c7a4', '#7a3e1d', '#f6d6de')),
]

const BOOKING: Booking = {
  id: 'b7c2e91a-4f3d-4c55-9a7e-2d1f0c8b6a43',
  status: 'confirmed',
  serviceId: 'svc-haircut',
  serviceName: 'Мужская стрижка',
  price: 900,
  durationMinutes: 45,
  specialistId: 'sp-azamat',
  specialistName: 'Азамат',
  date: '2026-12-05',
  time: '14:30',
  startsAt: '2026-12-05T08:30:00.000Z',
  endsAt: '2026-12-05T09:15:00.000Z',
  customerName: 'Айбек',
  business: BUSINESS,
}

/** A day from 10:00 to 20:00 by 15 minutes, `taken` the times already booked. */
const daySlots = (taken: string[] = []): TimeSlot[] => {
  const slots: TimeSlot[] = []
  for (let minutes = 10 * 60; minutes < 20 * 60; minutes += 15) {
    const time = `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
    slots.push({ time, isAvailable: !taken.includes(time) })
  }
  return slots
}

const BUSY_TIMES = [
  '10:00',
  '10:15',
  '10:30',
  '10:45',
  '12:00',
  '12:15',
  '12:30',
  '15:00',
  '15:15',
  '15:30',
  '15:45',
  '16:00',
  '18:30',
  '18:45',
]

const review = (
  id: string,
  authorName: string,
  rating: number,
  comment: string,
  extra: Partial<Review> = {},
): Review => ({
  id,
  rating,
  comment,
  authorName,
  reply: null,
  repliedAt: null,
  createdAt: '2026-11-20T10:00:00.000Z',
  specialistName: 'Азамат',
  serviceName: 'Мужская стрижка',
  serviceId: 'svc-haircut',
  authorId: null,
  ...extra,
})

const REVIEWS: Review[] = [
  review(
    'r1',
    'Нурлан А.',
    5,
    'Азамат - лучший! Сделал ровно то, что я показал на фото, и подсказал, как укладывать.',
    {
      reply: 'Спасибо, Нурлан! Ждём снова.',
      repliedAt: '2026-11-21T09:00:00.000Z',
    },
  ),
  review('r2', 'Бакыт Т.', 5, 'Быстро, аккуратно, без ожидания.', {
    createdAt: '2026-11-14T10:00:00.000Z',
  }),
  review('r3', 'Данияр К.', 4, 'Стрижка отличная, но пришлось подождать минут десять.', {
    createdAt: '2026-11-02T10:00:00.000Z',
  }),
  review('r4', 'Руслан М.', 5, 'Хожу только сюда.', { createdAt: '2026-10-28T10:00:00.000Z' }),
  review('r5', 'Тилек Ж.', 5, '', { createdAt: '2026-10-20T10:00:00.000Z' }),
  review('r6', 'Алмаз С.', 3, 'Нормально, ожидал большего за эти деньги.', {
    createdAt: '2026-10-11T10:00:00.000Z',
  }),
]

const reviewSummary = (items: Review[]): ReviewSummary => ({
  count: items.length,
  average: items.reduce((sum, item) => sum + item.rating, 0) / Math.max(items.length, 1),
  distribution: [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: items.filter((item) => item.rating === stars).length,
  })),
  items,
})

export {
  BOOKING,
  BUSINESS,
  BUSY_TIMES,
  CATEGORIES,
  daySlots,
  face,
  figma,
  PHOTOS,
  REVIEWS,
  review,
  reviewSummary,
  SERVICE_PHOTOS,
  SERVICES,
  SPECIALISTS,
}

import { setupI18n } from '@lingui/core'
import { describe, expect, it } from 'vitest'
import type { Recommendation, RecommendationReason } from '@/shared/api/types'
import { makeFormat } from '@/shared/i18n'
import { isDueAgain, shortReason as shortReasonIn, storyNote as storyNoteIn } from '../lib/reasons'

const i18n = setupI18n({ locale: 'en', messages: { en: {} } })
const t = i18n._.bind(i18n)
const format = makeFormat(i18n)
const item = (why: RecommendationReason) => ({ why, reason: '' }) as Recommendation
const shortReason = (why: RecommendationReason) => shortReasonIn(item(why), t, format)
const storyNote = (why: RecommendationReason) => storyNoteIn(item(why), t, format)

describe('shortReason', () => {
  it('keeps reasons that fit the card capsule', () => {
    expect(shortReason({ code: 'due_again', weeks: 5 })).toBe('Due again · 5 wk')
    expect(shortReason({ code: 'nearby', km: 1.24 })).toBe('Nearby · 1.2 km')
    expect(shortReason({ code: 'nearby', km: 0.85 })).toBe('Nearby · 850 m')
    expect(shortReason({ code: 'today', time: '15:00' })).toBe('Today from 15:00')
    expect(shortReason({ code: 'rating', rating: 4.7 })).toBe('Rating 4.7')
    expect(shortReason({ code: 'popular' })).toBe('Popular')
    expect(shortReason({ code: 'discount', percent: 20 })).toBe('−20%')
    expect(shortReason({ code: 'new_place' })).toBe('New place')
  })

  it('cuts long reasons to their lead or a short form', () => {
    expect(shortReason({ code: 'your_pick', kind: 'haircut' })).toBe('Your pick')
    expect(shortReason({ code: 'often_with', kind: 'beard' })).toBe('Often paired')
    expect(shortReason({ code: 'tomorrow', time: '15:00' })).toBe('Tomorrow 15:00')
  })

  it('shows the English line of an API without codes', () => {
    const old = { reason: 'Your pick · haircuts' } as Recommendation
    expect(shortReasonIn(old, t, format)).toBe('Your pick')
    expect(isDueAgain({ reason: 'Due again · 4 wk' } as Recommendation)).toBe(true)
  })
})

describe('storyNote', () => {
  it('says each reason in a word or two under a story tile', () => {
    expect(storyNote({ code: 'due_again', weeks: 5 })).toBe('Due again')
    expect(storyNote({ code: 'nearby', km: 1.2 })).toBe('Nearby')
    expect(storyNote({ code: 'today', time: '15:00' })).toBe('Today 15:00')
    expect(storyNote({ code: 'tomorrow', time: '9:30' })).toBe('Tomorrow 9:30')
    expect(storyNote({ code: 'rating', rating: 4.7 })).toBe('★ 4.7')
    expect(storyNote({ code: 'often_with', kind: 'nails' })).toBe('Often paired')
    expect(storyNote({ code: 'your_pick', kind: 'nails' })).toBe('Your pick')
    expect(storyNote({ code: 'your_usual' })).toBe('Your usual')
    expect(storyNote({ code: 'been_here' })).toBe('Been here')
    expect(storyNote({ code: 'similar' })).toBe('Similar')
  })
})

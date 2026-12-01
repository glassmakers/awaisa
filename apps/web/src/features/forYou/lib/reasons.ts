import { msg } from '@lingui/core/macro'
import type { Recommendation, RecommendationKind } from '@/shared/api/types'
import type { Format, Translate } from '@/shared/i18n'

// The API says why a service was picked as a code with its values (`why`, see
// `recommend-score.ts`); the words are ours, so the card speaks the page's language.

type Words = {
  /** The whole reason: «Due again · 5 wk», «Nearby · 1.2 km». */
  full: string
  /** Its shortest words, for a story tile or a card capsule that cannot hold the whole. */
  lead: string
}

const kindLabel = (kind: RecommendationKind, t: Translate) => {
  switch (kind) {
    case 'haircut':
      return t(msg({ message: 'haircuts', context: 'recommendation kind' }))
    case 'beard':
      return t(msg({ message: 'beard', context: 'recommendation kind' }))
    case 'coloring':
      return t(msg({ message: 'colour', context: 'recommendation kind' }))
    case 'nails':
      return t(msg({ message: 'nails', context: 'recommendation kind' }))
    case 'brows':
      return t(msg({ message: 'brows', context: 'recommendation kind' }))
    case 'massage':
      return t(msg({ message: 'massage', context: 'recommendation kind' }))
    case 'face':
      return t(msg({ message: 'face', context: 'recommendation kind' }))
    case 'tattoo':
      return t(msg({ message: 'tattoo', context: 'recommendation kind' }))
    case 'health':
      return t(msg({ message: 'health', context: 'recommendation kind' }))
    case 'waxing':
      return t(msg({ message: 'waxing', context: 'recommendation kind' }))
  }
}

const same = (words: string): Words => ({ full: words, lead: words })

const reasonWords = (item: Recommendation, t: Translate, format: Format): Words => {
  const why = item.why
  // An API from before reasons became codes: its English line as it came.
  if (!why) return { full: item.reason, lead: item.reason.split(' · ')[0] ?? item.reason }
  switch (why.code) {
    case 'due_again': {
      const weeks = why.weeks
      return {
        full: t(msg`Due again · ${weeks} wk`),
        lead: t(msg`Due again`),
      }
    }
    case 'your_pick': {
      const kind = kindLabel(why.kind, t)
      return { full: t(msg`Your pick · ${kind}`), lead: t(msg`Your pick`) }
    }
    case 'often_with':
      return same(t(msg`Often paired`))
    case 'nearby': {
      const meters = format.number(Math.round(why.km * 1000))
      const km = format.number(why.km, { maximumFractionDigits: 1, minimumFractionDigits: 1 })
      const distance = why.km < 1 ? t(msg`${meters} m`) : t(msg`${km} km`)
      return { full: t(msg`Nearby · ${distance}`), lead: t(msg`Nearby`) }
    }
    case 'today': {
      const time = why.time
      return { full: t(msg`Today from ${time}`), lead: t(msg`Today ${time}`) }
    }
    case 'tomorrow': {
      const time = why.time
      return { full: t(msg`Tomorrow from ${time}`), lead: t(msg`Tomorrow ${time}`) }
    }
    case 'rating': {
      const rating = format.number(why.rating, {
        maximumFractionDigits: 1,
        minimumFractionDigits: 1,
      })
      return { full: t(msg`Rating ${rating}`), lead: `★ ${rating}` }
    }
    case 'discount':
      return same(`−${why.percent}%`)
    case 'your_usual':
      return same(t(msg`Your usual`))
    case 'been_here':
      return same(t(msg`Been here`))
    case 'as_usual':
      return same(t(msg`As usual`))
    case 'similar':
      return same(t(msg`Similar`))
    case 'popular':
      return same(t(msg({ message: 'Popular', context: 'recommendation reason' })))
    case 'new_place':
      return same(t(msg`New place`))
  }
}

const CARD_REASON_LIMIT = 17

// The capsule on a 144px card holds about 17 characters: past that only the reason's lead is
// shown («Your pick · haircuts» → «Your pick»), never a word cut by an ellipsis.
const shortReason = (item: Recommendation, t: Translate, format: Format) => {
  const words = reasonWords(item, t, format)
  return words.full.length <= CARD_REASON_LIMIT ? words.full : words.lead
}

// Under a 76pt story tile there is room for about 12 characters: the reason in its shortest words
// («Your pick», «Due again», «Today 15:00», «★ 4.7»).
const storyNote = (item: Recommendation, t: Translate, format: Format) =>
  reasonWords(item, t, format).lead

const isDueAgain = (item: Recommendation) =>
  item.why ? item.why.code === 'due_again' : item.reason.startsWith('Due again')

export { isDueAgain, shortReason, storyNote }

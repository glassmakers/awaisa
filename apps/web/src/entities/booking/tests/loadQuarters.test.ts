import { describe, expect, it } from 'vitest'
import { toLoadQuarters } from '../lib/bookingUtils'

describe('toLoadQuarters', () => {
  it('draws nothing for a closed day', () => {
    expect(toLoadQuarters({ load: null, free: 0 })).toBeUndefined()
  })

  it('fills all four lines only when nothing is free', () => {
    expect(toLoadQuarters({ load: 1, free: 0 })).toBe(4)
    expect(toLoadQuarters({ load: 0.98, free: 1 })).toBe(3)
  })

  it('rounds the taken share to quarters', () => {
    expect(toLoadQuarters({ load: 0, free: 20 })).toBe(0)
    expect(toLoadQuarters({ load: 0.3, free: 14 })).toBe(1)
    expect(toLoadQuarters({ load: 0.55, free: 9 })).toBe(2)
  })
})

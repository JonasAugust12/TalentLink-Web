import { describe, expect, it } from 'vitest'

import { firstParam, positiveInt, titleizeSlug } from './blogListing'

describe('blogListing helpers', () => {
  it('normalizes search params from Next route input', () => {
    expect(firstParam(['first', 'second'])).toBe('first')
    expect(firstParam('single')).toBe('single')
    expect(firstParam(undefined)).toBeUndefined()
  })

  it('keeps pagination input positive and integer-based', () => {
    expect(positiveInt('3', 1)).toBe(3)
    expect(positiveInt('3.8', 1)).toBe(3)
    expect(positiveInt('-1', 1)).toBe(1)
    expect(positiveInt('abc', 1)).toBe(1)
  })

  it('turns taxonomy slugs into readable fallback labels', () => {
    expect(titleizeSlug('music-marketing')).toBe('Music Marketing')
    expect(titleizeSlug('dj-tips')).toBe('Dj Tips')
  })
})

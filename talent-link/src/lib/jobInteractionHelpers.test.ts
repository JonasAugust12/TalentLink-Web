import { describe, expect, it } from 'vitest'

import { formatAttachmentSize, normalizePortfolioLinks } from './jobInteractionHelpers'

describe('jobInteractionHelpers', () => {
  it('formats attachment sizes and normalizes portfolio links', () => {
    expect(formatAttachmentSize(2.5 * 1024 * 1024)).toBe('2.50 MB')
    expect(normalizePortfolioLinks([' https://demo.test ', '', 'https://portfolio.test'])).toEqual([
      'https://demo.test',
      'https://portfolio.test',
    ])
  })
})

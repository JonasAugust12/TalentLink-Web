import { describe, expect, it } from 'vitest'

import { aboutFadeInUp, aboutStaggerContainer, aboutStats, aboutValues } from './aboutPageConfig'

describe('about page config', () => {
  it('keeps value cards in the expected content order', () => {
    expect(aboutValues.map((value) => value.key)).toEqual([
      'community',
      'transparency',
      'innovation',
      'empowerment',
    ])
    expect(aboutValues.every((value) => value.icon)).toBe(true)
  })

  it('keeps stats in the expected content order', () => {
    expect(aboutStats).toEqual([
      { label: 'stats.artists', value: '2k+' },
      { label: 'stats.venues', value: '500+' },
      { label: 'stats.gigs', value: '10k+' },
      { label: 'stats.satisfaction', value: '98%' },
    ])
  })

  it('defines shared animation variants for about page sections', () => {
    expect(aboutFadeInUp).toMatchObject({
      hidden: { opacity: 0, y: 20 },
      show: { opacity: 1, y: 0 },
    })
    expect(aboutStaggerContainer.show).toMatchObject({
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    })
  })
})

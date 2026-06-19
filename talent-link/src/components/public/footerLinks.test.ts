import { describe, expect, it } from 'vitest'

import {
  FOOTER_FEEDBACK_URL,
  getFooterSections,
  getFooterSocialLinks,
  GOOGLE_PLAY_URL,
} from './footerLinks'

const t = (key: string) => key

describe('footer links', () => {
  it('builds footer sections with external feedback link metadata', () => {
    expect(getFooterSections(t)).toEqual([
      {
        title: 'aboutUs',
        links: [
          { href: '/about', label: 'about' },
          { href: '/contact', label: 'contact' },
          { href: '/careers', label: 'careers' },
        ],
      },
      {
        title: 'support',
        links: [
          { href: FOOTER_FEEDBACK_URL, label: 'feedback', isExternal: true },
          { href: '/help', label: 'help' },
          { href: '/terms', label: 'terms' },
          { href: '/privacy', label: 'privacy' },
        ],
      },
    ])
  })

  it('returns only configured social destinations', () => {
    expect(getFooterSocialLinks(t)).toHaveLength(1)
    expect(getFooterSocialLinks(t)[0]).toMatchObject({
      href: 'https://www.facebook.com/SoundspalHQ',
      isExternal: true,
      label: 'social.facebook',
    })
  })

  it('keeps the app download URL centralized', () => {
    expect(GOOGLE_PLAY_URL).toContain('play.google.com')
    expect(GOOGLE_PLAY_URL).toContain('utm_source=soundspal_web')
  })
})

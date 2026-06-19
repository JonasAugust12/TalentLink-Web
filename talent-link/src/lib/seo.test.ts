import { describe, expect, it } from 'vitest'

import { createFaqPageJsonLd, createPageMetadata, getCanonicalUrl, SITE_URL } from './seo'

describe('seo helpers', () => {
  it('normalizes canonical URLs', () => {
    expect(getCanonicalUrl()).toBe(SITE_URL)
    expect(getCanonicalUrl('/about')).toBe(`${SITE_URL}/about`)
    expect(getCanonicalUrl('help')).toBe(`${SITE_URL}/help`)
  })

  it('creates consistent page metadata', () => {
    expect(
      createPageMetadata({
        title: 'Help',
        description: 'Find answers',
        path: '/help',
      }),
    ).toMatchObject({
      title: 'Help',
      description: 'Find answers',
      alternates: {
        canonical: `${SITE_URL}/help`,
      },
      openGraph: {
        title: 'Help',
        description: 'Find answers',
        url: `${SITE_URL}/help`,
        siteName: 'Soundspal',
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Help',
        description: 'Find answers',
      },
    })
  })

  it('creates FAQPage JSON-LD from question and answer pairs', () => {
    expect(
      createFaqPageJsonLd({
        path: '/help',
        items: [{ question: 'What is Soundspal?', answer: 'A music talent platform.' }],
      }),
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/help#faq`,
      mainEntity: [
        {
          '@type': 'Question',
          name: 'What is Soundspal?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'A music talent platform.',
          },
        },
      ],
    })
  })
})

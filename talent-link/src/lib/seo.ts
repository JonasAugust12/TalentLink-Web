import type { Metadata } from 'next'

export const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'
export const DEFAULT_OG_IMAGE = '/og-image.jpg'

export function getCanonicalUrl(path = '/') {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return normalizedPath === '/' ? SITE_URL : `${SITE_URL}${normalizedPath}`
}

export function createPageMetadata({
  description,
  image = DEFAULT_OG_IMAGE,
  path,
  title,
  type = 'website',
}: {
  description: string
  image?: string
  path: string
  title: string
  type?: 'article' | 'profile' | 'website'
}): Metadata {
  const canonical = getCanonicalUrl(path)

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'Soundspal',
      type,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }
}

export function createFaqPageJsonLd({
  items,
  path,
}: {
  items: Array<{ answer: string; question: string }>
  path: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${getCanonicalUrl(path)}#faq`,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}

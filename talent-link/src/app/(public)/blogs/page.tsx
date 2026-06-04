import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { firstParam, getBlogTaxonomies, positiveInt } from '@/lib/blogListing'
import { blogServerService } from '@/services/blogServerService'
import type { BlogPost } from '@/types/blog'
import BlogListingContent from './_components/BlogListingContent'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'
const PAGE_SIZE = 12

interface BlogsPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

export const metadata: Metadata = {
  title: 'Music Industry Blog',
  description:
    'Read Soundspal guides for musicians, venues, producers, and creative teams. Learn how to find gigs, hire talent, and grow in the music industry.',
  alternates: {
    canonical: `${APP_URL}/blogs`,
  },
  openGraph: {
    title: 'Music Industry Blog | Soundspal',
    description:
      'Guides for musicians, venues, producers, and creative teams building careers in music.',
    url: `${APP_URL}/blogs`,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Music Industry Blog | Soundspal',
    description:
      'Guides for musicians, venues, producers, and creative teams building careers in music.',
  },
}

export default async function BlogsPage({ searchParams }: BlogsPageProps) {
  const params = (await searchParams) || {}
  const t = await getTranslations('BlogsPage')
  const tCommon = await getTranslations('Common')

  const q = firstParam(params.q)?.trim() || ''
  const topicId = firstParam(params.topic_id)?.trim() || ''
  const tagId = firstParam(params.tag_id)?.trim() || ''
  const page = positiveInt(firstParam(params.page), 1)

  let posts: BlogPost[] = []
  let total = 0
  let error = ''

  const taxonomies = await getBlogTaxonomies()

  try {
    const response = q
      ? await blogServerService.searchPosts({
          q,
          topic_id: topicId || undefined,
          tag_id: tagId || undefined,
          page,
          page_size: PAGE_SIZE,
        })
      : await blogServerService.listPosts({
          topic_id: topicId || undefined,
          tag_id: tagId || undefined,
          page,
          page_size: PAGE_SIZE,
          status: 'published',
        })
    posts = response.posts
    total = response.total
  } catch (err) {
    console.error('Failed to fetch blogs:', err)
    error = t('error')
  }

  const queryState = {
    q: q || undefined,
    topic_id: topicId || undefined,
    tag_id: tagId || undefined,
  }
  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Music Industry Blog',
    description: 'Read Soundspal guides for musicians, venues, producers, and creative teams.',
    url: `${APP_URL}/blogs`,
    mainEntity: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: `${APP_URL}/blogs/${post.slug || post.id}`,
      datePublished: post.published_at || post.created_at,
      dateModified: post.updated_at || post.published_at || post.created_at,
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <BlogListingContent
        title={t('title')}
        subtitle={t('subtitle')}
        posts={posts}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        q={q}
        query={queryState}
        error={error}
        topics={taxonomies.topics}
        tags={taxonomies.tags}
        selectedTopicSlug={taxonomies.topics.find((topic) => topic.id === topicId)?.slug}
        selectedTagSlug={taxonomies.tags.find((tag) => tag.id === tagId)?.slug}
        labels={{
          results: tCommon('results'),
          searchPlaceholder: t('searchPlaceholder'),
          searchSubmit: t('searchSubmit'),
          exploreAll: t('exploreAll'),
          empty: t('empty'),
          readMore: t('readMore'),
          previous: tCommon('previous'),
          next: tCommon('next'),
          filtersAll: t('filters.all'),
          filtersTopics: t('filters.topics'),
          filtersTags: t('filters.tags'),
        }}
      />
    </>
  )
}

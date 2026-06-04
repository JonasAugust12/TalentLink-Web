import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import {
  findTopic,
  firstParam,
  getBlogTaxonomies,
  positiveInt,
  titleizeSlug,
} from '@/lib/blogListing'
import { blogServerService } from '@/services/blogServerService'
import type { BlogPost } from '@/types/blog'
import BlogListingContent from '../../_components/BlogListingContent'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'
const PAGE_SIZE = 12

interface BlogTopicPageProps {
  params: Promise<{ slug: string }>
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: BlogTopicPageProps): Promise<Metadata> {
  const { slug } = await params
  const { topics } = await getBlogTaxonomies()
  const topic = findTopic(topics, slug)
  const name = topic?.name || titleizeSlug(slug)
  const title = topic?.meta_title || `${name} Articles`
  const description = topic?.meta_description || `Read Soundspal guides and insights about ${name}.`
  const canonical = `${APP_URL}/blogs/topics/${topic?.slug || slug}`

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

export default async function BlogTopicPage({ params, searchParams }: BlogTopicPageProps) {
  const { slug } = await params
  const rawParams = (await searchParams) || {}
  const t = await getTranslations('BlogsPage')
  const tCommon = await getTranslations('Common')
  const taxonomies = await getBlogTaxonomies()
  const topic = findTopic(taxonomies.topics, slug)
  const topicName = topic?.name || titleizeSlug(slug)
  const topicId = topic?.id || slug
  const q = firstParam(rawParams.q)?.trim() || ''
  const page = positiveInt(firstParam(rawParams.page), 1)

  let posts: BlogPost[] = []
  let total = 0
  let error = ''

  try {
    const response = q
      ? await blogServerService.searchPosts({
          q,
          topic_id: topicId,
          page,
          page_size: PAGE_SIZE,
        })
      : await blogServerService.listPosts({
          topic_id: topicId,
          page,
          page_size: PAGE_SIZE,
          status: 'published',
        })
    posts = response.posts
    total = response.total
  } catch (err) {
    console.error('Failed to fetch topic blogs:', err)
    error = t('error')
  }

  return (
    <BlogListingContent
      title={t('topicTitle', { topic: topicName })}
      subtitle={topic?.description || t('topicSubtitle', { topic: topicName })}
      posts={posts}
      total={total}
      page={page}
      pageSize={PAGE_SIZE}
      q={q}
      basePath={`/blogs/topics/${topic?.slug || slug}`}
      query={{ q: q || undefined }}
      error={error}
      topics={taxonomies.topics}
      tags={taxonomies.tags}
      selectedTopicSlug={topic?.slug || slug}
      breadcrumbItems={[{ label: t('title'), href: '/blogs' }, { label: topicName }]}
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
  )
}

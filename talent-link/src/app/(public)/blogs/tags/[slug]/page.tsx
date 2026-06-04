import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import {
  findTag,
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

interface BlogTagPageProps {
  params: Promise<{ slug: string }>
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: BlogTagPageProps): Promise<Metadata> {
  const { slug } = await params
  const { tags } = await getBlogTaxonomies()
  const tag = findTag(tags, slug)
  const name = tag?.name || titleizeSlug(slug)
  const title = `${name} Articles`
  const description = `Read Soundspal articles tagged with ${name}.`
  const canonical = `${APP_URL}/blogs/tags/${tag?.slug || slug}`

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

export default async function BlogTagPage({ params, searchParams }: BlogTagPageProps) {
  const { slug } = await params
  const rawParams = (await searchParams) || {}
  const t = await getTranslations('BlogsPage')
  const tCommon = await getTranslations('Common')
  const taxonomies = await getBlogTaxonomies()
  const tag = findTag(taxonomies.tags, slug)
  const tagName = tag?.name || titleizeSlug(slug)
  const tagId = tag?.id || slug
  const q = firstParam(rawParams.q)?.trim() || ''
  const page = positiveInt(firstParam(rawParams.page), 1)

  let posts: BlogPost[] = []
  let total = 0
  let error = ''

  try {
    const response = q
      ? await blogServerService.searchPosts({
          q,
          tag_id: tagId,
          page,
          page_size: PAGE_SIZE,
        })
      : await blogServerService.listPosts({
          tag_id: tagId,
          page,
          page_size: PAGE_SIZE,
          status: 'published',
        })
    posts = response.posts
    total = response.total
  } catch (err) {
    console.error('Failed to fetch tag blogs:', err)
    error = t('error')
  }

  return (
    <BlogListingContent
      title={t('tagTitle', { tag: tagName })}
      subtitle={t('tagSubtitle', { tag: tagName })}
      posts={posts}
      total={total}
      page={page}
      pageSize={PAGE_SIZE}
      q={q}
      basePath={`/blogs/tags/${tag?.slug || slug}`}
      query={{ q: q || undefined }}
      error={error}
      topics={taxonomies.topics}
      tags={taxonomies.tags}
      selectedTagSlug={tag?.slug || slug}
      breadcrumbItems={[{ label: t('title'), href: '/blogs' }, { label: tagName }]}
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

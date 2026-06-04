import { blogServerService } from '@/services/blogServerService'
import type { BlogTag, BlogTopic } from '@/types/blog'

export function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export function positiveInt(value: string | undefined, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback
}

export function titleizeSlug(slug: string) {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export async function getBlogTaxonomies(): Promise<{ topics: BlogTopic[]; tags: BlogTag[] }> {
  const [topicsResult, tagsResult] = await Promise.allSettled([
    blogServerService.listTopics(),
    blogServerService.listTags(),
  ])

  return {
    topics: topicsResult.status === 'fulfilled' ? topicsResult.value : [],
    tags: tagsResult.status === 'fulfilled' ? tagsResult.value : [],
  }
}

export function findTopic(topics: BlogTopic[], slug: string) {
  return topics.find((topic) => topic.slug === slug || topic.id === slug)
}

export function findTag(tags: BlogTag[], slug: string) {
  return tags.find((tag) => tag.slug === slug || tag.id === slug || tag.name === slug)
}

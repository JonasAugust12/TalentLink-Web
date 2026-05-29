import type { BlogPost } from '@/types/blog'

export const BLOG_STATUS_FILTERS = [
  'all',
  'draft',
  'review',
  'scheduled',
  'published',
  'archived',
] as const

export type BlogStatusFilter = (typeof BLOG_STATUS_FILTERS)[number]

export function formatBlogDate(value?: string) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function getBlogStatus(post: BlogPost) {
  return String(post.status || 'draft').toLowerCase()
}

export function formatBlogStatusLabel(status?: string) {
  const normalized = String(status || 'draft')
    .trim()
    .toLowerCase()
  if (!normalized) return 'Draft'
  return normalized
    .split(/[-_\s]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function getBlogSummary(posts: BlogPost[], total: number) {
  return {
    total,
    published: posts.filter((post) => getBlogStatus(post) === 'published').length,
    draft: posts.filter((post) => getBlogStatus(post) === 'draft').length,
    needsSeo: posts.filter((post) => !post.meta_title || !post.meta_description).length,
  }
}

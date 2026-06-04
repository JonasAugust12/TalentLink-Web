import { slugify } from '@/lib/utils'
import type { BlogListParams, BlogListResponse, BlogPost, BlogTag, BlogTopic } from '@/types/blog'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api'

interface BlogListMeta {
  page?: number
  page_size?: number
  total?: number
}

function unwrap(payload: unknown): unknown {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: unknown }).data
  }
  return payload
}

function normalizePost(raw: unknown): BlogPost {
  const p = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const media = Array.isArray(p.media) ? p.media : []
  const firstMediaUrl =
    media.length > 0 ? (media[0] as { url?: string } | undefined)?.url : undefined

  return {
    id: String(p.id || ''),
    title: String(p.title || ''),
    slug: String(p.slug || p.id || ''),
    content: p.content as string | undefined,
    short_description: (p.short_description ?? p.excerpt) as string | undefined,
    brief_description: (p.brief_description ?? p.short_description ?? p.excerpt) as
      | string
      | undefined,
    author_id: p.author_id as string | undefined,
    topic_id: p.topic_id as string | undefined,
    tags: Array.isArray(p.tags)
      ? (p.tags as string[])
      : Array.isArray(p.tag_objects)
        ? (p.tag_objects as Array<{ slug?: string; name?: string; id?: string }>).map(
            (tag) => tag.slug || tag.name || tag.id || '',
          )
        : [],
    media: media as BlogPost['media'],
    bookmark_count: Number(p.bookmark_count || 0),
    comment_count: Number(p.comment_count || 0),
    upvote_count: Number(p.upvote_count || 0),
    downvote_count: Number(p.downvote_count || 0),
    view_count: Number(p.view_count || 0),
    read_time: Number(p.read_time || 0),
    status: p.status as BlogPost['status'],
    created_at: p.created_at as string | undefined,
    updated_at: p.updated_at as string | undefined,
    published_at: p.published_at as string | undefined,
    cover_image_url: (p.cover_image_url ?? firstMediaUrl) as string | undefined,
    visibility: p.visibility as BlogPost['visibility'],
    meta_title: p.meta_title as string | undefined,
    meta_description: p.meta_description as string | undefined,
    canonical_url: p.canonical_url as string | undefined,
    cover_image_alt: p.cover_image_alt as string | undefined,
    author_name: p.author_name as string | undefined,
    author_avatar_url: p.author_avatar_url as string | undefined,
    excerpt: p.excerpt as string | undefined,
    topic: normalizeTopic(p.topic),
    tag_objects: normalizeTags(p.tag_objects),
    viewer_vote: (p.viewer_vote ?? null) as BlogPost['viewer_vote'],
    is_bookmarked: p.is_bookmarked as boolean | undefined,
    bookmarked_list_ids: (Array.isArray(p.bookmarked_list_ids)
      ? p.bookmarked_list_ids
      : []) as string[],
  }
}

function normalizeTopic(raw: unknown): BlogTopic | undefined {
  if (!raw) return undefined
  if (typeof raw === 'string') {
    const name = raw.trim()
    if (!name) return undefined
    const slug = slugify(name)
    return { id: slug, name, slug }
  }

  if (typeof raw !== 'object') return undefined
  const topic = raw as Record<string, unknown>
  const name = String(topic.name || topic.title || topic.slug || topic.id || '').trim()
  if (!name) return undefined
  const slug = String(topic.slug || slugify(name)).trim()
  return {
    id: String(topic.id || slug),
    name,
    slug,
    description: topic.description as string | undefined,
    meta_title: topic.meta_title as string | undefined,
    meta_description: topic.meta_description as string | undefined,
    post_count:
      typeof topic.post_count === 'number' ? topic.post_count : Number(topic.post_count || 0),
  }
}

function normalizeTag(raw: unknown): BlogTag | undefined {
  if (!raw) return undefined
  if (typeof raw === 'string') {
    const name = raw.trim()
    if (!name) return undefined
    const slug = slugify(name)
    return { id: slug, name, slug }
  }

  if (typeof raw !== 'object') return undefined
  const tag = raw as Record<string, unknown>
  const name = String(tag.name || tag.title || tag.slug || tag.id || '').trim()
  if (!name) return undefined
  const slug = String(tag.slug || slugify(name)).trim()
  return {
    id: String(tag.id || slug),
    name,
    slug,
    post_count: typeof tag.post_count === 'number' ? tag.post_count : Number(tag.post_count || 0),
  }
}

function normalizeTopics(raw: unknown): BlogTopic[] {
  const data = unwrap(raw)
  const obj = data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  const items = (
    Array.isArray(data) ? data : (obj.items ?? obj.topics ?? obj.data ?? [])
  ) as unknown
  if (!Array.isArray(items)) return []
  return items.map(normalizeTopic).filter((topic): topic is BlogTopic => Boolean(topic))
}

function normalizeTags(raw: unknown): BlogTag[] {
  const data = unwrap(raw)
  const obj = data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  const items = (Array.isArray(data) ? data : (obj.items ?? obj.tags ?? obj.data ?? [])) as unknown
  if (!Array.isArray(items)) return []
  return items.map(normalizeTag).filter((tag): tag is BlogTag => Boolean(tag))
}

function normalizeList(raw: unknown, params?: BlogListParams): BlogListResponse {
  const data = unwrap(raw)
  const obj = data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  const nested =
    obj.data && typeof obj.data === 'object' ? (obj.data as Record<string, unknown>) : {}
  const items = (obj.items ?? nested.items ?? obj.posts ?? nested.posts ?? data) as unknown
  const posts = Array.isArray(items) ? items.map(normalizePost) : []
  const meta = (obj.meta ?? nested.meta ?? {}) as BlogListMeta

  return {
    posts,
    total: Number(meta.total ?? obj.total ?? posts.length),
    limit: Number(meta.page_size ?? params?.page_size ?? params?.limit ?? posts.length),
    offset:
      params?.offset ??
      (Number(meta.page || params?.page || 1) - 1) *
        Number(meta.page_size || params?.page_size || posts.length),
  }
}

function buildUrl(path: string, params?: Record<string, string | number | string[] | undefined>) {
  const url = new URL(path.replace(/^\//, ''), API_URL.endsWith('/') ? API_URL : `${API_URL}/`)
  Object.entries(params || {}).forEach(([key, value]) => {
    if (value === undefined || value === '' || value === null) return
    if (Array.isArray(value)) {
      value.forEach((item) => item && url.searchParams.append(key, item))
      return
    }
    url.searchParams.set(key, String(value))
  })
  return url
}

async function getJson(
  path: string,
  params?: Record<string, string | number | string[] | undefined>,
) {
  const res = await fetch(buildUrl(path, params), { next: { revalidate: 300 } })
  if (!res.ok) throw new Error(`Blog API request failed: ${res.status}`)
  return res.json()
}

export const blogServerService = {
  listPosts: async (params?: BlogListParams): Promise<BlogListResponse> => {
    const pageSize = params?.page_size ?? params?.limit ?? 12
    const page =
      params?.page ??
      (params?.offset !== undefined ? Math.floor(params.offset / pageSize) + 1 : undefined) ??
      1

    const raw = await getJson('/blogs', {
      page,
      page_size: pageSize,
      status: params?.status || 'published',
      sort: params?.sort_by
        ? `${params.sort_by}:${params.sort_order || 'desc'}`
        : params?.sort_order
          ? `published_at:${params.sort_order}`
          : 'published_at:desc',
      topic_id: params?.topic_id,
      'tag_ids[]': params?.tag_id ? [params.tag_id] : undefined,
    })
    return normalizeList(raw, { ...params, page, page_size: pageSize })
  },

  searchPosts: async (params: BlogListParams): Promise<BlogListResponse> => {
    const pageSize = params.page_size ?? params.limit ?? 12
    const page = params.page ?? 1
    const raw = await getJson('/blogs/search', {
      q: params.q || params.search,
      page,
      page_size: pageSize,
      topic_id: params.topic_id,
      sort: params.sort_by
        ? `${params.sort_by}:${params.sort_order || 'desc'}`
        : 'published_at:desc',
      'tag_ids[]': params.tag_id ? [params.tag_id] : undefined,
    })
    return normalizeList(raw, { ...params, page, page_size: pageSize })
  },

  getPostBySlug: async (slug: string): Promise<BlogPost> => {
    const raw = await getJson(`/blogs/slug/${encodeURIComponent(slug)}`)
    return normalizePost(unwrap(raw))
  },

  listTopics: async (): Promise<BlogTopic[]> => {
    const raw = await getJson('/blogs/topics')
    return normalizeTopics(raw)
  },

  listTags: async (): Promise<BlogTag[]> => {
    const raw = await getJson('/blogs/tags')
    return normalizeTags(raw)
  },
}

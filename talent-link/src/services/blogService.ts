import axiosClient from '@/api/axios'
import { userService } from '@/services/userService'
import type {
  BlogComment,
  BlogListParams,
  BlogListResponse,
  BlogSearchParams,
  BlogSearchResponse,
  BlogPost,
  BlogVersionsResponse,
  BookmarkItem,
  BookmarkListItem,
  BookmarkPayload,
  CreateBlogCommentPayload,
  CreateBlogPostRequest,
  UnbookmarkResult,
  UpdateBlogPostRequest,
} from '@/types/blog'

const BLOG_DRAFT_CACHE_KEY = 'talentlink_blog_draft_cache_v1'
const BOOKMARK_LIST_CACHE_KEY = 'talentlink_bookmark_lists_v1'

function unwrap<T>(payload: unknown): T {
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: unknown }).data as T
  }
  return payload as T
}

type BlogVoteType = 'up' | 'down'
const BLOG_STATUSES = ['draft', 'review', 'scheduled', 'published', 'archived'] as const

function normalizeVoteType(input: string): BlogVoteType {
  const raw = String(input || '')
    .trim()
    .toLowerCase()
  if (!raw) throw new Error('Vote type is required')

  if (raw === 'up' || raw === 'like' || raw === 'upvote') return 'up'
  if (raw === 'down' || raw === 'dislike' || raw === 'downvote') return 'down'

  throw new Error(`Invalid vote type: ${input}`)
}

function canUseBrowserStorage() {
  return typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined'
}

function canUseLocalStorage() {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function readDraftCache(): Record<string, BlogPost> {
  if (!canUseBrowserStorage()) return {}
  try {
    const raw = window.sessionStorage.getItem(BLOG_DRAFT_CACHE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, BlogPost>) : {}
  } catch {
    return {}
  }
}

function writeDraftCache(cache: Record<string, BlogPost>) {
  if (!canUseBrowserStorage()) return
  try {
    window.sessionStorage.setItem(BLOG_DRAFT_CACHE_KEY, JSON.stringify(cache))
  } catch {
    // ignore quota/private mode errors
  }
}

function upsertDraftCache(post: BlogPost) {
  if (!post?.id) return
  const cache = readDraftCache()
  cache[post.id] = post
  writeDraftCache(cache)
}

function getDraftFromCache(id: string): BlogPost | null {
  const cache = readDraftCache()
  return cache[id] || null
}

function getDraftListFromCache(): BlogPost[] {
  const cache = readDraftCache()
  return Object.values(cache)
}

function removeDraftFromCache(idOrSlug: string) {
  if (!idOrSlug || !canUseBrowserStorage()) return
  const cache = readDraftCache()
  Object.entries(cache).forEach(([key, post]) => {
    if (key === idOrSlug || post.id === idOrSlug || post.slug === idOrSlug) {
      delete cache[key]
    }
  })
  writeDraftCache(cache)
}

function readBookmarkListsCache(): BookmarkListItem[] {
  if (!canUseLocalStorage()) return []
  try {
    const raw = window.localStorage.getItem(BOOKMARK_LIST_CACHE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as BookmarkListItem[]) : []
  } catch {
    return []
  }
}

function writeBookmarkListsCache(lists: BookmarkListItem[]) {
  if (!canUseLocalStorage()) return
  try {
    window.localStorage.setItem(BOOKMARK_LIST_CACHE_KEY, JSON.stringify(lists))
  } catch {
    // Ignore storage failures; bookmark lists still work from the API response.
  }
}

function upsertBookmarkListCache(list: BookmarkListItem) {
  if (!list?.id) return
  const lists = readBookmarkListsCache()
  writeBookmarkListsCache([list, ...lists.filter((item) => item.id !== list.id)])
}

function isHttpStatus(error: unknown, status: number) {
  return (
    !!error &&
    typeof error === 'object' &&
    'response' in error &&
    (error as { response?: { status?: number } }).response?.status === status
  )
}

function inferMediaType(fileNameOrUrl?: string): 'image' | 'video' | 'audio' {
  const value = (fileNameOrUrl || '').toLowerCase()
  if (/\.(mp4|mov|avi|mkv|webm)$/.test(value)) return 'video'
  if (/\.(mp3|wav|ogg|aac|m4a)$/.test(value)) return 'audio'
  return 'image'
}

function normalizePost(raw: unknown): BlogPost {
  const p = (raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}) as Record<
    string,
    unknown
  >
  const media = p.media as unknown as unknown[]
  const firstMediaUrl =
    Array.isArray(media) && media.length > 0
      ? (media[0] as { url?: string } | undefined)?.url
      : undefined
  return {
    id: p.id as string,
    title: p.title as string,
    slug: p.slug as string,
    content: p.content as string | undefined,
    short_description: p.short_description as string | undefined,
    brief_description: (p.brief_description ?? p.short_description) as string | undefined,
    author_id: p.author_id as string | undefined,
    topic_id: p.topic_id as string | undefined,
    tags: (Array.isArray(p.tags) ? p.tags : []) as string[],
    media: (Array.isArray(media) ? media : []) as unknown as BlogPost['media'],
    bookmark_count: (p.bookmark_count ?? 0) as number,
    comment_count: (p.comment_count ?? 0) as number,
    upvote_count: (p.upvote_count ?? 0) as number,
    downvote_count: (p.downvote_count ?? 0) as number,
    view_count: (p.view_count ?? 0) as number,
    read_time: (p.read_time ?? 0) as number,
    status: p.status as BlogPost['status'],
    created_at: p.created_at as string | undefined,
    updated_at: p.updated_at as string | undefined,
    published_at: p.published_at as string | undefined,
    cover_image_url: (p.cover_image_url ?? firstMediaUrl) as string | undefined,
    cover_image_alt: p.cover_image_alt as string | undefined,
    excerpt: p.excerpt as string | undefined,
    meta_title: p.meta_title as string | undefined,
    meta_description: p.meta_description as string | undefined,
    canonical_url: p.canonical_url as string | undefined,
    author_name: p.author_name as string | undefined,
    author_avatar_url: p.author_avatar_url as string | undefined,
    visibility: p.visibility as BlogPost['visibility'],
    featured: p.featured as boolean | undefined,
    scheduled_at: p.scheduled_at as string | undefined,
    list_ids: (Array.isArray(p.list_ids) ? p.list_ids : []) as string[],
    list_names: (Array.isArray(p.list_names) ? p.list_names : []) as string[],
  }
}

function normalizePostPatch(raw: unknown): Partial<BlogPost> {
  const p = (raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}) as Record<
    string,
    unknown
  >
  const patch: Partial<BlogPost> = {}
  const media = p.media as unknown as unknown[]

  if ('id' in p) patch.id = p.id as string
  if ('title' in p) patch.title = p.title as string
  if ('slug' in p) patch.slug = p.slug as string
  if ('content' in p) patch.content = p.content as string | undefined
  if ('short_description' in p) patch.short_description = p.short_description as string | undefined
  if ('brief_description' in p || 'short_description' in p) {
    patch.brief_description = (p.brief_description ?? p.short_description) as string | undefined
  }
  if ('author_id' in p) patch.author_id = p.author_id as string | undefined
  if ('topic_id' in p) patch.topic_id = p.topic_id as string | undefined
  if (Array.isArray(p.tags)) patch.tags = p.tags as string[]
  if (Array.isArray(media)) patch.media = media as BlogPost['media']
  if ('bookmark_count' in p) patch.bookmark_count = (p.bookmark_count ?? 0) as number
  if ('comment_count' in p) patch.comment_count = (p.comment_count ?? 0) as number
  if ('upvote_count' in p) patch.upvote_count = (p.upvote_count ?? 0) as number
  if ('downvote_count' in p) patch.downvote_count = (p.downvote_count ?? 0) as number
  if ('view_count' in p) patch.view_count = (p.view_count ?? 0) as number
  if ('read_time' in p) patch.read_time = (p.read_time ?? 0) as number
  if ('status' in p) patch.status = p.status as BlogPost['status']
  if ('created_at' in p) patch.created_at = p.created_at as string | undefined
  if ('updated_at' in p) patch.updated_at = p.updated_at as string | undefined
  if ('published_at' in p) patch.published_at = p.published_at as string | undefined
  if ('cover_image_url' in p || Array.isArray(media)) {
    patch.cover_image_url = (p.cover_image_url ??
      (Array.isArray(media) && media.length > 0
        ? (media[0] as { url?: string } | undefined)?.url
        : undefined)) as string | undefined
  }
  if ('cover_image_alt' in p) patch.cover_image_alt = p.cover_image_alt as string | undefined
  if ('excerpt' in p) patch.excerpt = p.excerpt as string | undefined
  if ('meta_title' in p) patch.meta_title = p.meta_title as string | undefined
  if ('meta_description' in p) patch.meta_description = p.meta_description as string | undefined
  if ('canonical_url' in p) patch.canonical_url = p.canonical_url as string | undefined
  if ('author_name' in p) patch.author_name = p.author_name as string | undefined
  if ('author_avatar_url' in p) patch.author_avatar_url = p.author_avatar_url as string | undefined
  if ('visibility' in p) patch.visibility = p.visibility as BlogPost['visibility']
  if ('featured' in p) patch.featured = p.featured as boolean | undefined
  if ('scheduled_at' in p) patch.scheduled_at = p.scheduled_at as string | undefined
  if (Array.isArray(p.list_ids)) patch.list_ids = p.list_ids as string[]
  if (Array.isArray(p.list_names)) patch.list_names = p.list_names as string[]

  return patch
}

function normalizeComment(raw: unknown): BlogComment {
  const comment =
    raw && typeof raw === 'object'
      ? (raw as Record<string, unknown>)
      : ({} as Record<string, unknown>)
  return {
    id: comment.id as string,
    author_id: comment.author_id as string | undefined,
    post_id: comment.post_id as string | undefined,
    content: comment.content as string | undefined,
    created_at: comment.created_at as string | undefined,
    updated_at: comment.updated_at as string | undefined,
    deleted_at: comment.deleted_at as string | undefined,
    parent_id: comment.parent_id as string | undefined,
    root_parent_id: comment.root_parent_id as string | undefined,
    depth: comment.depth as number | undefined,
    timestamp_seconds: comment.timestamp_seconds as number | undefined,
    audio: (comment.audio ?? comment.audio_attachment) as BlogComment['audio'],
    author_avatar_url: comment.author_avatar_url as string | undefined,
    author_username: comment.author_username as string | undefined,
  }
}

function normalizeListResponse(raw: unknown, params?: BlogListParams): BlogListResponse {
  const topLevel = (
    raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  ) as Record<string, unknown>
  const data = unwrap<unknown>(raw)
  const dataObj = (
    data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  ) as Record<string, unknown>

  const nestedData =
    dataObj.data && typeof dataObj.data === 'object'
      ? (dataObj.data as Record<string, unknown>)
      : undefined

  const posts = (dataObj.posts ??
    nestedData?.posts ??
    dataObj.items ??
    nestedData?.items ??
    dataObj.results ??
    nestedData?.results ??
    dataObj.data ??
    topLevel.data ??
    []) as unknown[]
  const pagination =
    dataObj.pagination && typeof dataObj.pagination === 'object'
      ? (dataObj.pagination as Record<string, unknown>)
      : dataObj.meta && typeof dataObj.meta === 'object'
        ? (dataObj.meta as Record<string, unknown>)
        : nestedData?.pagination && typeof nestedData.pagination === 'object'
          ? (nestedData.pagination as Record<string, unknown>)
          : nestedData?.meta && typeof nestedData.meta === 'object'
            ? (nestedData.meta as Record<string, unknown>)
            : undefined

  const total = (dataObj.total ??
    nestedData?.total ??
    pagination?.total_items ??
    pagination?.total ??
    posts.length) as number

  return {
    posts: Array.isArray(posts) ? posts.map(normalizePost) : [],
    total: typeof total === 'number' ? total : Number(total || 0),
    limit: params?.limit ?? params?.page_size,
    offset:
      params?.offset ??
      (params?.page && params?.page_size ? (params.page - 1) * params.page_size : undefined),
  }
}

function dedupePosts(posts: BlogPost[]) {
  const mergedById = new Map<string, BlogPost>()
  posts.forEach((post) => {
    if (post?.id) mergedById.set(post.id, post)
  })
  return Array.from(mergedById.values())
}

function getListApiParams(p: BlogListParams, page: number, pageSize: number) {
  return {
    page,
    page_size: pageSize,
    ...(p.sort_by || p.sort_order
      ? { sort: `${p.sort_by || 'published_at'}:${p.sort_order || 'desc'}` }
      : undefined),
    ...(p.topic_id ? { topic_id: p.topic_id } : undefined),
    ...(p.tag_id ? { 'tag_ids[]': [p.tag_id] } : undefined),
    ...(p.status ? { status: p.status } : undefined),
  }
}

function filterPostsForClient(posts: BlogPost[], p: BlogListParams) {
  const authorFiltered = p.author_id
    ? posts.filter((post) => post.author_id === p.author_id)
    : posts

  const keyword = (p.search || p.q || '').trim().toLowerCase()
  return authorFiltered.filter((post) => {
    if (p.status && String(post.status || '').toLowerCase() !== p.status.toLowerCase()) {
      return false
    }
    if (!keyword) return true
    const searchTarget = [
      post.title,
      post.slug,
      post.short_description,
      post.brief_description,
      post.excerpt,
      ...(post.tags || []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return searchTarget.includes(keyword)
  })
}

function paginatePosts(posts: BlogPost[], p: BlogListParams, fallbackLimit = 12) {
  const limit = p.limit ?? p.page_size ?? fallbackLimit
  const offset = p.offset ?? (p.page && p.page_size ? (p.page - 1) * p.page_size : 0)
  return { posts: posts.slice(offset, offset + limit), total: posts.length, limit, offset }
}

export const blogService = {
  listPosts: async (params?: BlogListParams): Promise<BlogListResponse> => {
    const p = params || {}
    const pageSize = p.page_size ?? p.limit ?? 12
    const offset = p.offset ?? (p.page ? (p.page - 1) * pageSize : 0)
    const page = p.page ?? Math.floor(offset / pageSize) + 1
    const keyword = (p.search || p.q || '').trim()

    if (p.include_all_statuses && !p.status) {
      const responses = await Promise.all(
        BLOG_STATUSES.map((status) =>
          axiosClient.get('/blogs', {
            params: { ...getListApiParams({ ...p, status }, 1, 100), status },
          }),
        ),
      )
      const apiPosts = responses.flatMap((res) => normalizeListResponse(res.data).posts)
      const mergedPosts = dedupePosts([...apiPosts, ...getDraftListFromCache()])
      return paginatePosts(filterPostsForClient(mergedPosts, p), p, pageSize)
    }

    if (p.include_drafts && !p.status) {
      const [publishedRes, draftsRes] = await Promise.all([
        axiosClient.get('/blogs', { params: getListApiParams(p, 1, 100) }),
        axiosClient.get('/blogs/drafts', { params: getListApiParams(p, 1, 100) }),
      ])
      const mergedPosts = dedupePosts([
        ...normalizeListResponse(publishedRes.data).posts,
        ...normalizeListResponse(draftsRes.data).posts,
        ...getDraftListFromCache(),
      ])
      return paginatePosts(filterPostsForClient(mergedPosts, p), p, pageSize)
    }

    if (keyword && !p.status) {
      const res = await axiosClient.get('/blogs/search', {
        params: {
          q: keyword,
          ...getListApiParams(p, page, pageSize),
        },
      })
      const normalized = normalizeListResponse(res.data, { ...p, page, page_size: pageSize })
      return {
        posts: normalized.posts,
        total: normalized.total,
        limit: pageSize,
        offset,
      }
    }

    if (keyword && p.status) {
      const res = await axiosClient.get('/blogs', {
        params: getListApiParams(p, 1, 100),
      })
      const filtered = filterPostsForClient(normalizeListResponse(res.data).posts, p)
      return paginatePosts(filtered, p, pageSize)
    }

    const res = await axiosClient.get('/blogs', {
      params: getListApiParams(p, page, pageSize),
    })

    const normalized = normalizeListResponse(res.data, { ...p, page, page_size: pageSize })
    return {
      posts: filterPostsForClient(normalized.posts, p),
      total: normalized.total,
      limit: pageSize,
      offset,
    }
  },

  searchBlogs: async (params: BlogSearchParams): Promise<BlogSearchResponse> => {
    const res = await axiosClient.get('/blogs/search', { params })
    const payload = res.data as BlogSearchResponse
    // Normalize items if needed, but assuming the API returns standard BlogPost structure
    if (payload?.data?.items) {
      payload.data.items = payload.data.items.map(normalizePost)
    }
    return payload
  },

  getPostById: async (id: string): Promise<BlogPost> => {
    const cached = getDraftFromCache(id)
    if (cached) return cached

    const res = await axiosClient.get(`/blogs/${id}`)
    const normalized = normalizePost(unwrap<unknown>(res.data))
    upsertDraftCache(normalized)
    return normalized
  },

  getFreshPostById: async (id: string): Promise<BlogPost> => {
    const res = await axiosClient.get(`/blogs/${id}`)
    return normalizePost(unwrap<unknown>(res.data))
  },

  getPostBySlug: async (slug: string): Promise<BlogPost> => {
    const cached = getDraftFromCache(slug)
    if (cached) return cached

    const res = await axiosClient.get(`/blogs/slug/${slug}`)
    const normalized = normalizePost(unwrap<unknown>(res.data))
    upsertDraftCache(normalized)
    return normalized
  },

  getComments: async (id: string): Promise<BlogComment[]> => {
    const res = await axiosClient.get(`/blogs/${id}/comments`)
    const data = unwrap<unknown>(res.data)
    const obj = data && typeof data === 'object' ? (data as Record<string, unknown>) : undefined
    const items = (obj?.data ?? obj?.comments ?? data ?? []) as unknown
    return Array.isArray(items) ? items.map(normalizeComment) : []
  },

  createComment: async (id: string, payload: CreateBlogCommentPayload): Promise<BlogComment> => {
    const res = await axiosClient.post(`/blogs/${id}/comments`, payload)
    const data = unwrap<unknown>(res.data)
    const obj = data && typeof data === 'object' ? (data as Record<string, unknown>) : undefined
    const created = obj?.data ?? obj?.comment ?? data
    return normalizeComment(created)
  },

  updateComment: async (commentId: string, payload: { content: string }): Promise<BlogComment> => {
    const res = await axiosClient.put(`/comments/${commentId}`, payload)
    const data = unwrap<unknown>(res.data)
    const obj = data && typeof data === 'object' ? (data as Record<string, unknown>) : undefined
    const updated = obj?.data ?? obj?.comment ?? data
    return normalizeComment(updated)
  },

  deleteComment: async (
    commentId: string,
  ): Promise<{ id?: string; message?: string } & Record<string, unknown>> => {
    const res = await axiosClient.delete(`/comments/${commentId}`)
    const payload = unwrap<unknown>(res.data)
    if (payload && typeof payload === 'object')
      return payload as { id?: string; message?: string } & Record<string, unknown>
    return { id: typeof payload === 'string' ? payload : undefined }
  },

  createPost: async (payload: CreateBlogPostRequest): Promise<BlogPost> => {
    const res = await axiosClient.post('/blogs', {
      title: payload.title,
      slug: payload.slug,
      content: payload.content,
      short_description: payload.short_description ?? payload.brief_description,
      excerpt: payload.excerpt,
      meta_title: payload.meta_title,
      meta_description: payload.meta_description,
      canonical_url: payload.canonical_url,
      cover_image_url: payload.cover_image_url,
      cover_image_alt: payload.cover_image_alt,
      featured: payload.featured,
      tags: payload.tags,
      topic_id: payload.topic_id,
      status: payload.status,
      scheduled_at: payload.scheduled_at,
      visibility: payload.visibility,
    })
    const created = normalizePost(unwrap<unknown>(res.data))
    upsertDraftCache(created)
    return created
  },

  updatePost: async (id: string, payload: UpdateBlogPostRequest): Promise<BlogPost> => {
    const res = await axiosClient.put(`/blogs/${id}`, {
      title: payload.title,
      slug: payload.slug,
      short_description: payload.short_description ?? payload.brief_description,
      excerpt: payload.excerpt,
      meta_title: payload.meta_title,
      meta_description: payload.meta_description,
      canonical_url: payload.canonical_url,
      cover_image_url: payload.cover_image_url,
      cover_image_alt: payload.cover_image_alt,
      featured: payload.featured,
      tags: payload.tags,
      topic_id: payload.topic_id,
      status: payload.status,
      scheduled_at: payload.scheduled_at,
      visibility: payload.visibility,
    })
    const existing = getDraftFromCache(id)
    const updated = {
      ...(existing || ({ id } as BlogPost)),
      ...normalizePostPatch(unwrap<unknown>(res.data)),
      ...payload,
      id,
    } as BlogPost
    upsertDraftCache(updated)
    return updated
  },

  deletePost: async (id: string): Promise<void> => {
    try {
      await axiosClient.delete(`/blogs/${id}`)
    } catch (error) {
      if (!isHttpStatus(error, 404)) throw error
    } finally {
      removeDraftFromCache(id)
    }
  },

  updateContent: async (id: string, content: string): Promise<BlogPost> => {
    const res = await axiosClient.put(`/blogs/${id}/content`, { content })
    const patch = normalizePostPatch(unwrap<unknown>(res.data))
    const cached = getDraftFromCache(id)
    const updated = {
      ...(cached || {}),
      ...patch,
      id: patch.id || id,
      content: patch.content || content,
    } as BlogPost
    upsertDraftCache(updated)
    return updated
  },

  uploadMedia: async (
    id: string,
    file: File,
    options?: { alt_text?: string; caption?: string },
  ): Promise<{ url?: string; file_url?: string; post?: BlogPost } & Record<string, unknown>> => {
    const uploaded = await userService.uploadMedia(file)
    const uploadedUrl =
      uploaded?.file_url ||
      (uploaded as typeof uploaded & { url?: string; path?: string })?.url ||
      (uploaded as typeof uploaded & { url?: string; path?: string })?.path
    if (!uploadedUrl) {
      throw new Error('Upload media thành công nhưng không nhận được URL file')
    }

    const attachRes = await axiosClient.post(`/blogs/${id}/media`, {
      url: uploadedUrl,
      media_type: inferMediaType(file.name || uploadedUrl),
      alt_text: options?.alt_text,
      caption: options?.caption,
    })

    const cached = getDraftFromCache(id)
    const attachedPost = {
      ...(cached || ({ id } as BlogPost)),
      ...normalizePostPatch(unwrap<unknown>(attachRes.data)),
      id,
    } as BlogPost
    upsertDraftCache(attachedPost)
    return { url: uploadedUrl, file_url: uploadedUrl, post: attachedPost, raw: attachRes.data }
  },

  publish: async (id: string): Promise<BlogPost> => {
    const res = await axiosClient.patch(`/blogs/${id}/publish`)
    const cached = getDraftFromCache(id)
    const patch = normalizePostPatch(unwrap<unknown>(res.data))
    const published = {
      ...(cached || ({ id } as BlogPost)),
      ...patch,
      id,
      status: patch.status || 'published',
    } as BlogPost
    upsertDraftCache(published)
    return published
  },

  getVersions: async (id: string): Promise<BlogVersionsResponse> => {
    const res = await axiosClient.get(`/blogs/${id}/versions`)
    const data = unwrap<unknown>(res.data)
    const obj = data && typeof data === 'object' ? (data as Record<string, unknown>) : undefined
    return {
      versions: (obj?.versions ??
        (obj?.data && typeof obj.data === 'object'
          ? (obj.data as Record<string, unknown>).versions
          : undefined) ??
        data ??
        []) as BlogVersionsResponse['versions'],
      total: (obj?.total ??
        (obj?.data && typeof obj.data === 'object'
          ? (obj.data as Record<string, unknown>).total
          : undefined)) as number | undefined,
    }
  },

  bookmarkPost: async (id: string, payload?: BookmarkPayload): Promise<BookmarkItem> => {
    const res = await axiosClient.post(`/blogs/${id}/bookmark`, payload || {})
    return unwrap<BookmarkItem>(res.data)
  },

  unbookmarkPost: async (id: string, payload?: BookmarkPayload): Promise<UnbookmarkResult> => {
    const res = await axiosClient.delete(`/blogs/${id}/bookmark`, { data: payload || {} })
    return unwrap<UnbookmarkResult>(res.data)
  },

  getBookmarks: async (listId?: string): Promise<BlogPost[]> => {
    const params = listId ? { list_id: listId } : undefined
    const res = await axiosClient.get('/bookmarks', { params })
    const data = unwrap<unknown>(res.data)
    const obj = data && typeof data === 'object' ? (data as Record<string, unknown>) : undefined
    const items = (Array.isArray(data) ? data : (obj?.data ?? [])) as unknown
    return Array.isArray(items) ? items.map(normalizePost) : []
  },

  createBookmarkList: async (name: string): Promise<BookmarkListItem> => {
    const res = await axiosClient.post('/bookmarks/lists', { name })
    const created = unwrap<BookmarkListItem>(res.data)
    upsertBookmarkListCache(created)
    return created
  },

  getBookmarkLists: async (): Promise<BookmarkListItem[]> => {
    try {
      const res = await axiosClient.get('/bookmarks/lists')
      const data = unwrap<unknown>(res.data)
      const obj = data && typeof data === 'object' ? (data as Record<string, unknown>) : undefined
      const items = (Array.isArray(data) ? data : (obj?.data ?? [])) as unknown
      const lists = Array.isArray(items) ? (items as BookmarkListItem[]) : []
      const cached = readBookmarkListsCache()
      const merged = [
        ...lists,
        ...cached.filter((item) => !lists.some((list) => list.id === item.id)),
      ]
      writeBookmarkListsCache(merged)
      return merged
    } catch {
      return readBookmarkListsCache()
    }
  },

  votePost: async (id: string, voteType: string): Promise<BlogPost> => {
    const vote_type = normalizeVoteType(voteType)
    const res = await axiosClient.post(`/blogs/${id}/vote`, { vote_type })
    return normalizePost(unwrap<unknown>(res.data))
  },

  removeVote: async (id: string): Promise<BlogPost> => {
    const res = await axiosClient.delete(`/blogs/${id}/vote`)
    return normalizePost(unwrap<unknown>(res.data))
  },
}

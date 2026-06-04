import { create } from 'zustand'

import { blogService } from '@/services/blogService'
import type { BlogPost, BookmarkListItem } from '@/types/blog'

type BookmarkIds = Record<string, true>

interface BlogBookmarkState {
  ownerId: string | null
  posts: BlogPost[]
  lists: BookmarkListItem[]
  bookmarkIds: BookmarkIds
  bookmarksLoaded: boolean
  listsLoaded: boolean
  loadingBookmarks: boolean
  loadingLists: boolean
  togglingIds: Record<string, true>
  error: 'bookmarks' | 'lists' | null
  reset: () => void
  loadBookmarks: (ownerId: string, force?: boolean) => Promise<void>
  loadLists: (ownerId: string, force?: boolean) => Promise<void>
  toggleBookmark: (ownerId: string, postId: string) => Promise<boolean>
  togglePostInList: (ownerId: string, postId: string, listId: string) => Promise<void>
  createList: (ownerId: string, name: string) => Promise<BookmarkListItem>
}

const emptyState = {
  ownerId: null,
  posts: [],
  lists: [],
  bookmarkIds: {},
  bookmarksLoaded: false,
  listsLoaded: false,
  loadingBookmarks: false,
  loadingLists: false,
  togglingIds: {},
  error: null,
} satisfies Omit<
  BlogBookmarkState,
  'reset' | 'loadBookmarks' | 'loadLists' | 'toggleBookmark' | 'togglePostInList' | 'createList'
>

function idsFromPosts(posts: BlogPost[]) {
  return posts.reduce<BookmarkIds>((ids, post) => {
    if (post.id) ids[post.id] = true
    return ids
  }, {})
}

export const useBlogBookmarkStore = create<BlogBookmarkState>((set, get) => {
  const prepareOwner = (ownerId: string) => {
    if (get().ownerId === ownerId) return
    set({ ...emptyState, ownerId })
  }

  const loadBookmarks = async (ownerId: string, force = false) => {
    prepareOwner(ownerId)
    const state = get()
    if ((!force && state.bookmarksLoaded) || state.loadingBookmarks) return

    set({ loadingBookmarks: true, error: null })
    try {
      const posts = await blogService.getBookmarks()
      if (get().ownerId !== ownerId) return
      set({ posts, bookmarkIds: idsFromPosts(posts), bookmarksLoaded: true })
    } catch (error) {
      if (get().ownerId === ownerId) set({ error: 'bookmarks' })
      throw error
    } finally {
      if (get().ownerId === ownerId) set({ loadingBookmarks: false })
    }
  }

  const loadLists = async (ownerId: string, force = false) => {
    prepareOwner(ownerId)
    const state = get()
    if ((!force && state.listsLoaded) || state.loadingLists) return

    set({ loadingLists: true, error: null })
    try {
      const lists = await blogService.getBookmarkLists()
      if (get().ownerId === ownerId) set({ lists, listsLoaded: true })
    } catch (error) {
      if (get().ownerId === ownerId) set({ error: 'lists' })
      throw error
    } finally {
      if (get().ownerId === ownerId) set({ loadingLists: false })
    }
  }

  return {
    ...emptyState,
    reset: () => set(emptyState),
    loadBookmarks,
    loadLists,
    toggleBookmark: async (ownerId, postId) => {
      prepareOwner(ownerId)
      const wasBookmarked = Boolean(get().bookmarkIds[postId])
      set((state) => ({ togglingIds: { ...state.togglingIds, [postId]: true }, error: null }))

      try {
        if (wasBookmarked) {
          await blogService.unbookmarkPost(postId)
          set((state) => {
            const bookmarkIds = { ...state.bookmarkIds }
            delete bookmarkIds[postId]
            return { bookmarkIds, posts: state.posts.filter((post) => post.id !== postId) }
          })
        } else {
          await blogService.bookmarkPost(postId)
          set((state) => ({ bookmarkIds: { ...state.bookmarkIds, [postId]: true } }))
        }
        await loadBookmarks(ownerId, true).catch(() => {
          // Keep the confirmed local state if the background refresh fails.
        })
        return !wasBookmarked
      } finally {
        if (get().ownerId === ownerId) {
          set((state) => {
            const togglingIds = { ...state.togglingIds }
            delete togglingIds[postId]
            return { togglingIds }
          })
        }
      }
    },
    togglePostInList: async (ownerId, postId, listId) => {
      prepareOwner(ownerId)
      const post = get().posts.find((item) => item.id === postId)
      const isInList = post?.list_ids?.includes(listId) ?? false
      set((state) => ({ togglingIds: { ...state.togglingIds, [postId]: true }, error: null }))

      try {
        if (isInList) {
          await blogService.unbookmarkPost(postId, { list_id: listId })
        } else {
          await blogService.bookmarkPost(postId, { list_id: listId })
        }
        set((state) => ({
          posts: state.posts.map((item) => {
            if (item.id !== postId) return item
            const list = state.lists.find((candidate) => candidate.id === listId)
            const listIds = new Set(item.list_ids || [])
            const listNames = new Set(item.list_names || [])
            if (isInList) {
              listIds.delete(listId)
              if (list?.name) listNames.delete(list.name)
            } else {
              listIds.add(listId)
              if (list?.name) listNames.add(list.name)
            }
            return { ...item, list_ids: [...listIds], list_names: [...listNames] }
          }),
        }))
        await loadBookmarks(ownerId, true).catch(() => {
          // Keep the confirmed local state if the background refresh fails.
        })
      } finally {
        if (get().ownerId === ownerId) {
          set((state) => {
            const togglingIds = { ...state.togglingIds }
            delete togglingIds[postId]
            return { togglingIds }
          })
        }
      }
    },
    createList: async (ownerId, name) => {
      prepareOwner(ownerId)
      const created = await blogService.createBookmarkList(name)
      if (get().ownerId === ownerId) {
        set((state) => ({
          lists: [created, ...state.lists.filter((list) => list.id !== created.id)],
          listsLoaded: true,
        }))
      }
      return created
    },
  }
})

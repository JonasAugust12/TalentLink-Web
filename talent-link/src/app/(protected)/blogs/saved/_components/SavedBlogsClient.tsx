'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { Bookmark, FolderPlus, Loader2, Plus, RefreshCw, Search } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { useBlogBookmarkStore } from '@/stores/blogBookmarkStore'
import SavedBlogCard from './SavedBlogCard'

export default function SavedBlogsClient() {
  const t = useTranslations('SavedBlogs')
  const { user } = useAuth()
  const ownerId = user?.id
  const [query, setQuery] = useState('')
  const [selectedListId, setSelectedListId] = useState('all')
  const [newListName, setNewListName] = useState('')
  const [creatingList, setCreatingList] = useState(false)

  const posts = useBlogBookmarkStore((state) => state.posts)
  const lists = useBlogBookmarkStore((state) => state.lists)
  const bookmarksLoaded = useBlogBookmarkStore((state) => state.bookmarksLoaded)
  const listsLoaded = useBlogBookmarkStore((state) => state.listsLoaded)
  const loadingBookmarks = useBlogBookmarkStore((state) => state.loadingBookmarks)
  const loadingLists = useBlogBookmarkStore((state) => state.loadingLists)
  const error = useBlogBookmarkStore((state) => state.error)
  const loadBookmarks = useBlogBookmarkStore((state) => state.loadBookmarks)
  const loadLists = useBlogBookmarkStore((state) => state.loadLists)
  const createList = useBlogBookmarkStore((state) => state.createList)

  useEffect(() => {
    if (!ownerId) return
    Promise.allSettled([loadBookmarks(ownerId), loadLists(ownerId)])
  }, [loadBookmarks, loadLists, ownerId])

  const visiblePosts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    return posts.filter((post) => {
      if (selectedListId !== 'all' && !post.list_ids?.includes(selectedListId)) return false
      if (!normalizedQuery) return true
      return [post.title, post.short_description, post.excerpt, ...(post.tags || [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery)
    })
  }, [posts, query, selectedListId])

  const handleCreateList = async (event: FormEvent) => {
    event.preventDefault()
    const name = newListName.trim()
    if (!ownerId || !name) return

    try {
      setCreatingList(true)
      const created = await createList(ownerId, name)
      setNewListName('')
      setSelectedListId(created.id)
      toast.success(t('listCreated'))
    } catch (createError) {
      console.error(createError)
      toast.error(t('listCreateError'))
    } finally {
      setCreatingList(false)
    }
  }

  const retry = () => {
    if (!ownerId) return
    Promise.allSettled([loadBookmarks(ownerId, true), loadLists(ownerId, true)])
  }

  const initialLoading =
    !ownerId || (!bookmarksLoaded && loadingBookmarks) || (!listsLoaded && loadingLists)

  return (
    <div className="min-h-screen relative pb-20">
      <section className="relative border-b pt-24 pb-12 md:pt-32 md:pb-16 overflow-hidden bg-linear-to-br from-primary/15 via-primary/8 to-primary/5">
        <div className="absolute inset-0 bg-linear-to-br from-primary/16 via-primary/8 to-transparent" />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to right, hsl(var(--primary) / 0.25) 1px, transparent 1px),
              linear-gradient(to bottom, hsl(var(--primary) / 0.25) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />

        <div className="relative mx-auto w-full max-w-[1320px] px-4 md:px-6 z-10">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/70 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-primary">
              <Bookmark className="h-3.5 w-3.5" />
              {t('eyebrow')}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">{t('title')}</h1>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
              {t('subtitle')}
            </p>
          </div>
        </div>
      </section>

      <div className="w-full bg-linear-to-br from-muted/50 via-muted/30 to-muted/40 relative">
        <div className="mx-auto grid w-full max-w-[1180px] gap-8 px-4 py-8 md:px-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside>
            <div className="sticky top-24 space-y-6">
              <div>
                <h2 className="mb-3 text-xs font-semibold uppercase text-muted-foreground">
                  {t('collections')}
                </h2>
                <nav className="space-y-1">
                  <button
                    type="button"
                    onClick={() => setSelectedListId('all')}
                    className={cn(
                      'flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors',
                      selectedListId === 'all'
                        ? 'bg-primary/10 font-semibold text-primary'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    <span>{t('allSaved')}</span>
                    <span>{posts.length}</span>
                  </button>
                  {lists.map((list) => (
                    <button
                      key={list.id}
                      type="button"
                      onClick={() => setSelectedListId(list.id)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors',
                        selectedListId === list.id
                          ? 'bg-primary/10 font-semibold text-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )}
                    >
                      <span className="truncate">{list.name}</span>
                      <span>{posts.filter((post) => post.list_ids?.includes(list.id)).length}</span>
                    </button>
                  ))}
                </nav>
              </div>

              <form onSubmit={handleCreateList} className="space-y-2">
                <label
                  htmlFor="bookmark-list-name"
                  className="text-xs font-semibold uppercase text-muted-foreground"
                >
                  {t('newCollection')}
                </label>
                <Input
                  id="bookmark-list-name"
                  value={newListName}
                  onChange={(event) => setNewListName(event.target.value)}
                  placeholder={t('listPlaceholder')}
                  maxLength={80}
                />
                <Button
                  type="submit"
                  variant="outline"
                  className="w-full"
                  disabled={!newListName.trim() || creatingList}
                >
                  {creatingList ? <Loader2 className="animate-spin" /> : <Plus />}
                  {t('createList')}
                </Button>
              </form>
            </div>
          </aside>

          <main className="min-w-0">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold">{t('articles')}</h2>
                <p className="text-sm text-muted-foreground">
                  {t('resultCount', { count: visiblePosts.length })}
                </p>
              </div>
              <div className="relative sm:w-[280px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t('search')}
                  className="pl-9"
                />
              </div>
            </div>

            {error && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
                <span>{error === 'lists' ? t('loadListsError') : t('loadError')}</span>
                <Button type="button" variant="outline" size="sm" onClick={retry}>
                  <RefreshCw />
                  {t('retry')}
                </Button>
              </div>
            )}

            {initialLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }, (_, index) => (
                  <Skeleton key={index} className="h-[180px] w-full rounded-lg" />
                ))}
              </div>
            ) : visiblePosts.length > 0 && ownerId ? (
              <div className="space-y-4">
                {visiblePosts.map((post) => (
                  <SavedBlogCard key={post.id} ownerId={ownerId} post={post} lists={lists} />
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-border bg-background/60 px-6 py-16 text-center">
                <FolderPlus className="mx-auto h-8 w-8 text-muted-foreground" />
                <h2 className="mt-4 text-lg font-bold">
                  {query ? t('noMatches') : t('emptyTitle')}
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                  {query ? t('noMatchesDescription') : t('emptyDescription')}
                </p>
                {!query && (
                  <Button asChild className="mt-6">
                    <Link href="/blogs">{t('browse')}</Link>
                  </Button>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

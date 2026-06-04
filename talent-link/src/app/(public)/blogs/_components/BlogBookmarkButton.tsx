'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Bookmark, BookmarkCheck, Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { useAuth } from '@/hooks/useAuth'
import { useBlogBookmarkStore } from '@/stores/blogBookmarkStore'

interface BlogBookmarkButtonProps {
  postId: string
  className?: string
  showLabel?: boolean
}

export default function BlogBookmarkButton({
  postId,
  className,
  showLabel = false,
}: BlogBookmarkButtonProps) {
  const t = useTranslations('BlogsPage')
  const detailT = useTranslations('BlogDetail')
  const router = useRouter()
  const { isAuthenticated, user } = useAuth()
  const ownerId = user?.id
  const isBookmarked = useBlogBookmarkStore((state) => Boolean(state.bookmarkIds[postId]))
  const bookmarksLoaded = useBlogBookmarkStore((state) => state.bookmarksLoaded)
  const loadingBookmarks = useBlogBookmarkStore((state) => state.loadingBookmarks)
  const loading = useBlogBookmarkStore((state) => Boolean(state.togglingIds[postId]))
  const loadBookmarks = useBlogBookmarkStore((state) => state.loadBookmarks)
  const toggleBookmark = useBlogBookmarkStore((state) => state.toggleBookmark)
  const resetBookmarks = useBlogBookmarkStore((state) => state.reset)

  useEffect(() => {
    if (!isAuthenticated || !ownerId) {
      resetBookmarks()
      return
    }

    loadBookmarks(ownerId).catch(() => {
      // Bookmark hydration is progressive enhancement on public pages.
    })
  }, [isAuthenticated, loadBookmarks, ownerId, resetBookmarks])

  const handleClick = async (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    if (!isAuthenticated || !ownerId) {
      router.push('/auth/login')
      return
    }

    try {
      const saved = await toggleBookmark(ownerId, postId)
      toast.success(saved ? detailT('bookmark.add') : detailT('bookmark.remove'))
    } catch (error) {
      console.error(error)
      toast.error(detailT('bookmark.error'))
    }
  }

  return (
    <button
      type="button"
      disabled={loading || (isAuthenticated && loadingBookmarks && !bookmarksLoaded)}
      onClick={handleClick}
      className={
        className ||
        'inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/80 px-3 py-2 text-sm font-medium text-foreground shadow-sm transition hover:bg-background disabled:opacity-50'
      }
      aria-label={t('bookmark.label')}
      aria-pressed={isBookmarked}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : isBookmarked ? (
        <BookmarkCheck className="h-4 w-4 text-primary" />
      ) : (
        <Bookmark className="h-4 w-4 text-muted-foreground" />
      )}
      {showLabel && <span>{isBookmarked ? detailT('saved') : detailT('save')}</span>}
    </button>
  )
}

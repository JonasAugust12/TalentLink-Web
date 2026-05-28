'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { BookMarked, Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { useAuth } from '@/hooks/useAuth'
import { blogService } from '@/services/blogService'
import type { BlogPost } from '@/types/blog'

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
  const { isAuthenticated } = useAuth()
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true
    const run = async () => {
      if (!isAuthenticated) return
      try {
        const items = await blogService.getBookmarks()
        if (active) setIsBookmarked(items.some((post: BlogPost) => post.id === postId))
      } catch {
        // The bookmark state is progressive enhancement for public pages.
      }
    }
    run()
    return () => {
      active = false
    }
  }, [isAuthenticated, postId])

  const handleClick = async (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    if (!isAuthenticated) {
      router.push('/auth/login')
      return
    }

    try {
      setLoading(true)
      if (isBookmarked) {
        await blogService.unbookmarkPost(postId)
        setIsBookmarked(false)
        toast.success(detailT('bookmark.remove'))
      } else {
        await blogService.bookmarkPost(postId)
        setIsBookmarked(true)
        toast.success(detailT('bookmark.add'))
      }
    } catch (error) {
      console.error(error)
      toast.error(detailT('bookmark.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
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
      ) : (
        <BookMarked
          className={`h-4 w-4 ${isBookmarked ? 'text-primary' : 'text-muted-foreground'}`}
          fill={isBookmarked ? 'currentColor' : 'none'}
        />
      )}
      {showLabel && <span>{isBookmarked ? detailT('saved') : detailT('save')}</span>}
    </button>
  )
}

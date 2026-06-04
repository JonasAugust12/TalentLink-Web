'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Share2, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { blogService } from '@/services/blogService'
import type { BlogPost } from '@/types/blog'
import BlogBookmarkButton from '../../_components/BlogBookmarkButton'

interface BlogEngagementActionsProps {
  post: BlogPost
  commentCount?: number
  onPostChange?: (post: BlogPost) => void
  onRefreshPost?: () => Promise<void>
}

function applyVoteTransition(
  post: BlogPost,
  previousVote: 'like' | 'dislike' | null,
  nextVote: 'like' | 'dislike' | null,
) {
  let upvoteCount = post.upvote_count ?? 0
  let downvoteCount = post.downvote_count ?? 0

  if (previousVote === 'like') upvoteCount = Math.max(0, upvoteCount - 1)
  if (previousVote === 'dislike') downvoteCount = Math.max(0, downvoteCount - 1)
  if (nextVote === 'like') upvoteCount += 1
  if (nextVote === 'dislike') downvoteCount += 1

  return { ...post, upvote_count: upvoteCount, downvote_count: downvoteCount }
}

export default function BlogEngagementActions({
  post,
  commentCount,
  onPostChange,
  onRefreshPost,
}: BlogEngagementActionsProps) {
  const t = useTranslations('BlogDetail')
  const router = useRouter()
  const { isAuthenticated, user } = useAuth()
  const [voting, setVoting] = useState<'like' | 'dislike' | null>(null)
  const [myVote, setMyVote] = useState<'like' | 'dislike' | null>(null)
  const [voteError, setVoteError] = useState<string | null>(null)
  const voteStorageKey = useMemo(
    () => (user?.id && post?.id ? `soundspal_blog_vote_${user.id}_${post.id}` : null),
    [post?.id, user?.id],
  )

  useEffect(() => {
    if (!voteStorageKey) {
      setMyVote(null)
      return
    }

    try {
      const storedVote = window.localStorage.getItem(voteStorageKey)
      setMyVote(storedVote === 'like' || storedVote === 'dislike' ? storedVote : null)
    } catch {
      setMyVote(null)
    }
  }, [voteStorageKey])

  const persistVote = (vote: 'like' | 'dislike' | null) => {
    if (!voteStorageKey) return
    try {
      if (vote) window.localStorage.setItem(voteStorageKey, vote)
      else window.localStorage.removeItem(voteStorageKey)
    } catch {
      // Ignore private-mode storage failures.
    }
  }

  const handleVote = async (voteType: 'like' | 'dislike') => {
    if (!post?.id) return
    if (!isAuthenticated) {
      router.push('/auth/login')
      return
    }

    const previousVote = myVote
    const nextVote = previousVote === voteType ? null : voteType
    const previousPost = post
    try {
      setVoting(voteType)
      setVoteError(null)
      setMyVote(nextVote)
      onPostChange?.(applyVoteTransition(post, previousVote, nextVote))
      const updated = !nextVote
        ? await blogService.removeVote(post.id)
        : await blogService.votePost(post.id, voteType)
      onPostChange?.(updated)
      persistVote(nextVote)
      await onRefreshPost?.()
    } catch (error: unknown) {
      console.error(error)
      setMyVote(previousVote)
      onPostChange?.(previousPost)
      const status = (error as { response?: { status?: number } })?.response?.status
      if (status === 401) {
        router.push('/auth/login')
        return
      }
      setVoteError(t('voteError'))
    } finally {
      setVoting(null)
    }
  }

  const handleShare = async () => {
    try {
      const url = window.location.href
      if (navigator.share) {
        await navigator.share({ title: post.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        toast.success(t('shareSuccess'))
      }
    } catch (error) {
      if ((error as { name?: string })?.name === 'AbortError') return
      console.error(error)
      toast.error(t('shareError'))
    }
  }

  return (
    <div className="mt-12 pt-8 border-t border-border/50">
      <p className="text-sm font-medium text-muted-foreground mb-4">
        {t('upvotes', { count: post.upvote_count ?? 0 })}
        {' · '}
        {t('comments', { count: commentCount ?? post.comment_count ?? 0 })}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <BlogBookmarkButton postId={post.id} showLabel />
        <Button
          variant={myVote === 'like' ? 'default' : 'outline'}
          className="rounded-full gap-2"
          disabled={voting !== null}
          onClick={() => handleVote('like')}
        >
          <ThumbsUp className="h-4 w-4" />
          {t('like')} ({post.upvote_count ?? 0})
        </Button>
        <Button
          variant={myVote === 'dislike' ? 'default' : 'outline'}
          className={`rounded-full gap-2 ${myVote === 'dislike' ? 'bg-destructive hover:bg-destructive/90 text-destructive-foreground border-destructive' : ''}`}
          disabled={voting !== null}
          onClick={() => handleVote('dislike')}
        >
          <ThumbsDown className="h-4 w-4" />
          {t('dislike')} ({post.downvote_count ?? 0})
        </Button>
        <Button variant="outline" className="rounded-full gap-2" onClick={handleShare}>
          <Share2 className="h-4 w-4" />
          {t('share')}
        </Button>
        {voteError && <span className="text-sm text-destructive">{voteError}</span>}
      </div>
    </div>
  )
}

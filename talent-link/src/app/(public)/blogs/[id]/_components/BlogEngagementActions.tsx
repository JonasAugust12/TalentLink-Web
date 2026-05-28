'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ThumbsDown, ThumbsUp } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { blogService } from '@/services/blogService'
import type { BlogPost } from '@/types/blog'
import BlogBookmarkButton from '../../_components/BlogBookmarkButton'

interface BlogEngagementActionsProps {
  post: BlogPost
}

export default function BlogEngagementActions({ post: initialPost }: BlogEngagementActionsProps) {
  const t = useTranslations('BlogDetail')
  const router = useRouter()
  const [post, setPost] = useState(initialPost)
  const [voting, setVoting] = useState<'like' | 'dislike' | null>(null)
  const [myVote, setMyVote] = useState<'like' | 'dislike' | null>(null)
  const [voteError, setVoteError] = useState<string | null>(null)

  const handleVote = async (voteType: 'like' | 'dislike') => {
    if (!post?.id) return
    try {
      setVoting(voteType)
      setVoteError(null)
      const isTogglingOff = myVote === voteType
      setMyVote(isTogglingOff ? null : voteType)
      const updated = isTogglingOff
        ? await blogService.removeVote(post.id)
        : await blogService.votePost(post.id, voteType)
      setPost(updated)
    } catch (error: unknown) {
      console.error(error)
      const status = (error as { response?: { status?: number } })?.response?.status
      if (status === 401) {
        router.push('/auth/login')
        return
      }
      setVoteError(t('commentError'))
    } finally {
      setVoting(null)
    }
  }

  return (
    <div className="mt-12 pt-8 border-t border-border/50">
      <p className="text-sm font-medium text-muted-foreground mb-4">
        {t('upvotes', { count: post.upvote_count ?? 0 })}
        {' · '}
        {t('comments', { count: post.comment_count ?? 0 })}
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
        {voteError && <span className="text-sm text-destructive">{voteError}</span>}
      </div>
    </div>
  )
}

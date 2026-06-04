'use client'

import { useCallback, useEffect, useState } from 'react'

import { blogService } from '@/services/blogService'
import type { BlogPost } from '@/types/blog'
import BlogCommentSection from './BlogCommentSection'
import BlogEngagementActions from './BlogEngagementActions'

interface BlogReaderInteractionsProps {
  post: BlogPost
}

export default function BlogReaderInteractions({ post }: BlogReaderInteractionsProps) {
  const [readerPost, setReaderPost] = useState(post)
  const [commentCount, setCommentCount] = useState(0)

  const refreshPost = useCallback(async () => {
    try {
      const latest = await blogService.getFreshPostById(post.id)
      setReaderPost((current) => ({ ...current, ...latest }))
    } catch (error) {
      console.error('Failed to refresh blog counters:', error)
    }
  }, [post.id])

  const handleCommentCountChange = useCallback((count: number) => {
    setCommentCount(count)
    setReaderPost((current) =>
      current.comment_count === count ? current : { ...current, comment_count: count },
    )
  }, [])

  useEffect(() => {
    const timeout = window.setTimeout(refreshPost, 0)

    const handleFocus = () => refreshPost()
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') refreshPost()
    }
    const interval = window.setInterval(refreshPost, 45000)

    window.addEventListener('focus', handleFocus)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.clearTimeout(timeout)
      window.clearInterval(interval)
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [refreshPost])

  return (
    <>
      <BlogEngagementActions
        post={readerPost}
        commentCount={commentCount}
        onPostChange={setReaderPost}
        onRefreshPost={refreshPost}
      />
      <BlogCommentSection postId={post.id} onCommentCountChange={handleCommentCountChange} />
    </>
  )
}

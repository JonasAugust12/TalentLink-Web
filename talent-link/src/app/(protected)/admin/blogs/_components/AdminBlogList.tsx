'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Eye, FileText, Loader2, Pencil, Trash2, UploadCloud } from 'lucide-react'

import type { BlogPost } from '@/types/blog'
import { resolveMediaUrl } from '@/lib/utils'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

import { formatBlogDate, formatBlogStatusLabel, getBlogStatus } from './blogAdminShared'

interface AdminBlogListProps {
  posts: BlogPost[]
  loading: boolean
  actionLoading: string | null
  onPublish: (id: string) => void
  onDelete: (id: string) => void
}

export function AdminBlogList({
  posts,
  loading,
  actionLoading,
  onPublish,
  onDelete,
}: AdminBlogListProps) {
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null)

  if (loading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-40 animate-pulse rounded-2xl border border-border/40 bg-card/60"
          />
        ))}
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="rounded-2xl border border-border/50 bg-card/40 py-16 text-center">
        <FileText className="mx-auto mb-4 h-14 w-14 text-muted-foreground/50" />
        <p className="text-lg text-muted-foreground">No blog posts found.</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {posts.map((post) => {
          const cover = post.cover_image_url ? resolveMediaUrl(post.cover_image_url) : ''
          const status = getBlogStatus(post)
          const isPublished = status === 'published'
          const isPublishing = actionLoading === `publish:${post.id}`
          const isDeleting = actionLoading === `delete:${post.id}`

          return (
            <Card
              key={post.id}
              className="group overflow-hidden rounded-2xl border-border/50 bg-card/80 transition-colors hover:border-primary/30"
            >
              <CardContent className="flex flex-col gap-4 p-4 md:flex-row">
                <div className="relative h-32 w-full overflow-hidden rounded-xl bg-muted md:h-28 md:w-52 md:shrink-0">
                  {cover ? (
                    <Image
                      src={cover}
                      alt={post.cover_image_alt || post.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="h-full w-full bg-linear-to-br from-primary/15 to-transparent" />
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                    <Badge variant={isPublished ? 'default' : 'secondary'} className="capitalize">
                      {formatBlogStatusLabel(status)}
                    </Badge>
                    {post.published_at && (
                      <span className="text-muted-foreground">
                        {formatBlogDate(post.published_at)}
                      </span>
                    )}
                  </div>

                  <h3 className="line-clamp-2 text-xl font-semibold leading-tight">
                    {post.title || 'Untitled post'}
                  </h3>
                  <p className="mt-1 truncate text-xs text-muted-foreground">/{post.slug}</p>
                  {(post.short_description || post.brief_description || post.excerpt) && (
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                      {post.short_description || post.brief_description || post.excerpt}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <Button asChild variant="ghost" size="sm" className="h-8 gap-1 px-2">
                      <Link href={`/admin/blogs/${post.id}/edit`}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Link>
                    </Button>
                    {post.slug ? (
                      <Button asChild variant="ghost" size="sm" className="h-8 gap-1 px-2">
                        <Link href={`/blogs/${post.slug}`} target="_blank">
                          <Eye className="h-3.5 w-3.5" />
                          Preview
                        </Link>
                      </Button>
                    ) : (
                      <Button variant="ghost" size="sm" className="h-8 gap-1 px-2" disabled>
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={isDeleting}
                      onClick={() => setDeleteTarget(post)}
                      className="h-8 gap-1 px-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      Delete
                    </Button>
                    <Button
                      variant={isPublished ? 'secondary' : 'outline'}
                      size="sm"
                      disabled={isPublished || isPublishing || isDeleting}
                      onClick={() => onPublish(post.id)}
                      className="ml-auto h-8 gap-1 rounded-full px-3"
                    >
                      {isPublishing ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <UploadCloud className="h-3.5 w-3.5" />
                      )}
                      {isPublished ? 'Published' : 'Publish now'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete blog post?"
        description={`This will permanently delete "${deleteTarget?.title || 'this post'}". This action cannot be undone.`}
        confirmText="Delete post"
        variant="destructive"
        onConfirm={() => {
          if (!deleteTarget) return
          onDelete(deleteTarget.id)
          setDeleteTarget(null)
        }}
      />
    </>
  )
}

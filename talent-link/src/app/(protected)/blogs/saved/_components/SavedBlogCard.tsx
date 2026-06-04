'use client'

import Image from 'next/image'
import Link from 'next/link'
import { BookmarkMinus, Check, Ellipsis, ExternalLink, FolderPlus, Loader2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { resolveMediaUrl } from '@/lib/utils'
import { useBlogBookmarkStore } from '@/stores/blogBookmarkStore'
import type { BlogPost, BookmarkListItem } from '@/types/blog'

interface SavedBlogCardProps {
  ownerId: string
  post: BlogPost
  lists: BookmarkListItem[]
}

function description(post: BlogPost) {
  return post.short_description || post.brief_description || post.excerpt || ''
}

export default function SavedBlogCard({ ownerId, post, lists }: SavedBlogCardProps) {
  const t = useTranslations('SavedBlogs')
  const loading = useBlogBookmarkStore((state) => Boolean(state.togglingIds[post.id]))
  const toggleBookmark = useBlogBookmarkStore((state) => state.toggleBookmark)
  const togglePostInList = useBlogBookmarkStore((state) => state.togglePostInList)
  const href = `/blogs/${post.slug || post.id}`
  const imageUrl = resolveMediaUrl(post.cover_image_url || '/images/blogs/default_blogs.png')

  const handleRemove = async () => {
    try {
      await toggleBookmark(ownerId, post.id)
      toast.success(t('removed'))
    } catch (error) {
      console.error(error)
      toast.error(t('actionError'))
    }
  }

  const handleToggleList = async (listId: string) => {
    try {
      await togglePostInList(ownerId, post.id, listId)
      toast.success(t('listUpdated'))
    } catch (error) {
      console.error(error)
      toast.error(t('actionError'))
    }
  }

  return (
    <Card className="overflow-hidden border-border/60 bg-card/80 shadow-sm">
      <div className="grid gap-0 sm:grid-cols-[180px_minmax(0,1fr)]">
        <Link
          href={href}
          className="relative block aspect-[16/9] overflow-hidden bg-muted sm:aspect-auto"
        >
          <Image
            src={imageUrl}
            alt={post.cover_image_alt || post.title}
            fill
            sizes="(min-width: 640px) 180px, 100vw"
            className="object-cover transition-transform duration-500 hover:scale-105"
          />
        </Link>

        <div className="flex min-w-0 flex-col gap-4 p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Link href={href} className="hover:text-primary transition-colors">
                <h2 className="line-clamp-2 text-base font-bold leading-snug">{post.title}</h2>
              </Link>
              {description(post) && (
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {description(post)}
                </p>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={loading}
                  aria-label={t('actions')}
                  className="shrink-0"
                >
                  {loading ? <Loader2 className="animate-spin" /> : <Ellipsis />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuItem asChild>
                  <Link href={href} target="_blank" rel="noopener noreferrer">
                    <ExternalLink />
                    {t('openArticle')}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="flex items-center gap-2">
                  <FolderPlus className="h-4 w-4" />
                  {t('organize')}
                </DropdownMenuLabel>
                {lists.length > 0 ? (
                  lists.map((list) => (
                    <DropdownMenuCheckboxItem
                      key={list.id}
                      checked={post.list_ids?.includes(list.id) ?? false}
                      onSelect={(event) => {
                        event.preventDefault()
                        handleToggleList(list.id)
                      }}
                    >
                      {list.name}
                    </DropdownMenuCheckboxItem>
                  ))
                ) : (
                  <DropdownMenuItem disabled>{t('noLists')}</DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={handleRemove}>
                  <BookmarkMinus />
                  {t('remove')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-2">
            {post.list_names?.map((name) => (
              <span
                key={name}
                className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
              >
                <Check className="h-3 w-3" />
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}

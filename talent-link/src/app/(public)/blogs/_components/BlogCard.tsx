import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

import { Card } from '@/components/ui/card'
import { resolveMediaUrl } from '@/lib/utils'
import type { BlogPost } from '@/types/blog'
import BlogBookmarkButton from './BlogBookmarkButton'

interface BlogCardProps {
  post: BlogPost
  featured?: boolean
  readMoreLabel: string
}

function formatDate(value?: string) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function authorName(post: BlogPost) {
  return post.author_name || 'Soundspal Team'
}

function description(post: BlogPost) {
  return post.short_description || post.brief_description || post.excerpt || ''
}

export default function BlogCard({ post, featured = false, readMoreLabel }: BlogCardProps) {
  const href = `/blogs/${post.slug || post.id}`
  const imageUrl = resolveMediaUrl(post.cover_image_url || '/images/job/default-job.jpg')
  const imageAlt = post.cover_image_alt || post.title

  if (featured) {
    return (
      <Link href={href} className="block group">
        <Card className="overflow-hidden shadow-sm border-border/50 bg-card/80 hover:shadow-lg transition-all duration-300">
          <div className="flex flex-col md:flex-row">
            <div className="relative md:w-1/2 aspect-[16/9] md:aspect-auto overflow-hidden bg-muted">
              <Image
                src={imageUrl}
                alt={imageAlt}
                fill
                priority
                sizes="(min-width: 1024px) 640px, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <BlogBookmarkButton
                postId={post.id}
                className="absolute top-4 right-4 z-10 rounded-full p-2.5 bg-background/85 backdrop-blur-sm shadow-sm border border-border/40 hover:bg-background transition disabled:opacity-50"
              />
            </div>
            <div className="flex flex-col justify-center p-6 md:p-8 lg:p-10 md:w-1/2">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider mb-3">
                {formatDate(post.published_at || post.created_at)}
              </span>
              <h2 className="text-xl md:text-2xl lg:text-3xl font-bold tracking-tight mb-3 group-hover:text-primary/90 transition-colors line-clamp-2">
                {post.title}
              </h2>
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed line-clamp-3 mb-6">
                {description(post)}
              </p>
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium truncate">{authorName(post)}</span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-primary uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                  {readMoreLabel} <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </div>
        </Card>
      </Link>
    )
  }

  return (
    <Link href={href} className="block h-full group">
      <Card className="h-full overflow-hidden shadow-sm border-border/50 bg-card/80 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
        <div className="relative aspect-[16/9] overflow-hidden bg-muted">
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <BlogBookmarkButton
            postId={post.id}
            className="absolute top-3 right-3 z-10 rounded-full p-2 bg-background/85 backdrop-blur-sm shadow-sm border border-border/40 hover:bg-background transition disabled:opacity-50"
          />
        </div>
        <div className="p-5 flex flex-col flex-1">
          <span className="text-[11px] font-semibold text-primary uppercase tracking-wider mb-2">
            {formatDate(post.published_at || post.created_at)}
          </span>
          <h3 className="text-base font-bold tracking-tight mb-2 line-clamp-2 group-hover:text-primary/90 transition-colors">
            {post.title}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-4">
            {description(post)}
          </p>
          <div className="mt-auto flex items-center justify-between gap-4 pt-4 border-t border-border/30">
            <span className="text-xs font-medium text-muted-foreground truncate">
              {authorName(post)}
            </span>
            <span className="flex items-center gap-1 text-[11px] font-semibold text-primary uppercase tracking-wider group-hover:translate-x-0.5 transition-transform">
              {readMoreLabel} <ChevronRight className="h-3 w-3" />
            </span>
          </div>
        </div>
      </Card>
    </Link>
  )
}

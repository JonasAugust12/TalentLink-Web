import Link from 'next/link'
import { Hash, Layers3 } from 'lucide-react'

import { cn } from '@/lib/utils'
import type { BlogTag, BlogTopic } from '@/types/blog'

interface BlogTaxonomyFiltersProps {
  topics: BlogTopic[]
  tags: BlogTag[]
  selectedTopicSlug?: string
  selectedTagSlug?: string
  labels: {
    all: string
    topics: string
    tags: string
  }
}

function pillClass(active: boolean) {
  return cn(
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
    active
      ? 'border-primary bg-primary text-primary-foreground'
      : 'border-border/60 bg-background/80 text-muted-foreground hover:border-primary/40 hover:text-primary',
  )
}

export default function BlogTaxonomyFilters({
  topics,
  tags,
  selectedTopicSlug,
  selectedTagSlug,
  labels,
}: BlogTaxonomyFiltersProps) {
  if (topics.length === 0 && tags.length === 0) return null

  return (
    <div className="mb-8 space-y-4 rounded-lg border border-border/60 bg-background/70 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/blogs" className={pillClass(!selectedTopicSlug && !selectedTagSlug)}>
          {labels.all}
        </Link>
      </div>

      {topics.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Layers3 className="h-3.5 w-3.5" />
            {labels.topics}
          </span>
          {topics.slice(0, 10).map((topic) => (
            <Link
              key={topic.id}
              href={`/blogs/topics/${topic.slug}`}
              className={pillClass(topic.slug === selectedTopicSlug)}
            >
              {topic.name}
              {topic.post_count ? <span className="opacity-70">{topic.post_count}</span> : null}
            </Link>
          ))}
        </div>
      )}

      {tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            <Hash className="h-3.5 w-3.5" />
            {labels.tags}
          </span>
          {tags.slice(0, 16).map((tag) => (
            <Link
              key={tag.id}
              href={`/blogs/tags/${tag.slug}`}
              className={pillClass(tag.slug === selectedTagSlug)}
            >
              {tag.name}
              {tag.post_count ? <span className="opacity-70">{tag.post_count}</span> : null}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

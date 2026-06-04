import Link from 'next/link'
import { Search, Sparkles } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { BlogPost, BlogTag, BlogTopic } from '@/types/blog'
import BlogBreadcrumbs from './BlogBreadcrumbs'
import BlogCard from './BlogCard'
import BlogPagination from './BlogPagination'
import BlogTaxonomyFilters from './BlogTaxonomyFilters'

interface BlogListingContentProps {
  title: string
  subtitle: string
  posts: BlogPost[]
  total: number
  page: number
  pageSize: number
  q?: string
  basePath?: string
  query?: Record<string, string | undefined>
  error?: string
  selectedTopicSlug?: string
  selectedTagSlug?: string
  topics: BlogTopic[]
  tags: BlogTag[]
  breadcrumbItems?: Array<{ label: string; href?: string }>
  labels: {
    results: string
    searchPlaceholder: string
    searchSubmit: string
    exploreAll: string
    empty: string
    readMore: string
    previous: string
    next: string
    filtersAll: string
    filtersTopics: string
    filtersTags: string
  }
}

export default function BlogListingContent({
  title,
  subtitle,
  posts,
  total,
  page,
  pageSize,
  q = '',
  basePath = '/blogs',
  query = {},
  error,
  selectedTopicSlug,
  selectedTagSlug,
  topics,
  tags,
  breadcrumbItems = [{ label: 'Blogs' }],
  labels,
}: BlogListingContentProps) {
  const featuredPost = page === 1 && posts.length > 0 ? posts[0] : null
  const restPosts = featuredPost ? posts.slice(1) : posts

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
          <BlogBreadcrumbs items={breadcrumbItems} />
          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">{title}</h1>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed">{subtitle}</p>
          </div>
        </div>
      </section>

      <div className="w-full bg-linear-to-br from-muted/50 via-muted/30 to-muted/40 relative">
        <div className="mx-auto w-full max-w-[1320px] px-4 md:px-6 py-8 md:py-10 relative z-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border/50 bg-card/70 px-4 py-2 text-sm font-medium">
              <Sparkles className="h-4 w-4 text-primary" />
              {total} {labels.results}
            </div>

            <form action={basePath} className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
              <div className="relative sm:w-[320px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  name="q"
                  defaultValue={q}
                  placeholder={labels.searchPlaceholder}
                  className="pl-9"
                />
              </div>
              <Button type="submit">{labels.searchSubmit}</Button>
              {(q || selectedTopicSlug || selectedTagSlug) && (
                <Button type="button" asChild variant="outline">
                  <Link href="/blogs">{labels.exploreAll}</Link>
                </Button>
              )}
            </form>
          </div>

          <BlogTaxonomyFilters
            topics={topics}
            tags={tags}
            selectedTopicSlug={selectedTopicSlug}
            selectedTagSlug={selectedTagSlug}
            labels={{
              all: labels.filtersAll,
              topics: labels.filtersTopics,
              tags: labels.filtersTags,
            }}
          />

          {error ? (
            <div className="text-center py-16 border border-dashed border-border rounded-xl">
              <p className="text-destructive font-medium">{error}</p>
            </div>
          ) : posts.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground text-lg">{labels.empty}</p>
              <Button variant="outline" asChild className="mt-4">
                <Link href="/blogs">{labels.exploreAll}</Link>
              </Button>
            </Card>
          ) : (
            <div className="space-y-8">
              {featuredPost && (
                <BlogCard post={featuredPost} featured readMoreLabel={labels.readMore} />
              )}

              {restPosts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {restPosts.map((post) => (
                    <BlogCard key={post.id} post={post} readMoreLabel={labels.readMore} />
                  ))}
                </div>
              )}

              <BlogPagination
                page={page}
                pageSize={pageSize}
                total={total}
                query={query}
                basePath={basePath}
                previousLabel={labels.previous}
                nextLabel={labels.next}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

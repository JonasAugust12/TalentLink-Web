import type { Metadata } from 'next'
import Link from 'next/link'
import { Search, Sparkles } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { blogServerService } from '@/services/blogServerService'
import type { BlogPost } from '@/types/blog'
import BlogCard from './_components/BlogCard'
import BlogPagination from './_components/BlogPagination'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'
const PAGE_SIZE = 12

interface BlogsPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

export const metadata: Metadata = {
  title: 'Music Industry Blog',
  description:
    'Read Soundspal guides for musicians, venues, producers, and creative teams. Learn how to find gigs, hire talent, and grow in the music industry.',
  alternates: {
    canonical: `${APP_URL}/blogs`,
  },
  openGraph: {
    title: 'Music Industry Blog | Soundspal',
    description:
      'Guides for musicians, venues, producers, and creative teams building careers in music.',
    url: `${APP_URL}/blogs`,
    type: 'website',
  },
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function positiveInt(value: string | undefined, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback
}

export default async function BlogsPage({ searchParams }: BlogsPageProps) {
  const params = (await searchParams) || {}
  const t = await getTranslations('BlogsPage')
  const tCommon = await getTranslations('Common')

  const q = first(params.q)?.trim() || ''
  const topicId = first(params.topic_id)?.trim() || ''
  const tagId = first(params.tag_id)?.trim() || ''
  const page = positiveInt(first(params.page), 1)

  let posts: BlogPost[] = []
  let total = 0
  let error = ''

  try {
    const response = q
      ? await blogServerService.searchPosts({
          q,
          topic_id: topicId || undefined,
          tag_id: tagId || undefined,
          page,
          page_size: PAGE_SIZE,
        })
      : await blogServerService.listPosts({
          topic_id: topicId || undefined,
          tag_id: tagId || undefined,
          page,
          page_size: PAGE_SIZE,
          status: 'published',
        })
    posts = response.posts
    total = response.total
  } catch (err) {
    console.error('Failed to fetch blogs:', err)
    error = t('error')
  }

  const featuredPost = page === 1 && posts.length > 0 ? posts[0] : null
  const restPosts = featuredPost ? posts.slice(1) : posts
  const queryState = {
    q: q || undefined,
    topic_id: topicId || undefined,
    tag_id: tagId || undefined,
  }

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
          <div className="max-w-3xl">
            <h1 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">{t('title')}</h1>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
              {t('subtitle')}
            </p>
          </div>
        </div>
      </section>

      <div className="w-full bg-linear-to-br from-muted/50 via-muted/30 to-muted/40 relative">
        <div className="mx-auto w-full max-w-[1320px] px-4 md:px-6 py-8 md:py-10 relative z-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border/50 bg-card/70 px-4 py-2 text-sm font-medium">
              <Sparkles className="h-4 w-4 text-primary" />
              {total} {tCommon('results') || 'results'}
            </div>

            <form action="/blogs" className="flex w-full flex-col gap-3 sm:flex-row md:w-auto">
              <div className="relative sm:w-[320px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  name="q"
                  defaultValue={q}
                  placeholder={t('searchPlaceholder')}
                  className="pl-9"
                />
              </div>
              {topicId && <input type="hidden" name="topic_id" value={topicId} />}
              {tagId && <input type="hidden" name="tag_id" value={tagId} />}
              <Button type="submit">{t('readMore')}</Button>
              {(q || topicId || tagId) && (
                <Button type="button" asChild variant="outline">
                  <Link href="/blogs">{t('exploreAll')}</Link>
                </Button>
              )}
            </form>
          </div>

          {error ? (
            <div className="text-center py-16 border border-dashed border-border rounded-xl">
              <p className="text-destructive font-medium">{error}</p>
            </div>
          ) : posts.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground text-lg">{t('empty')}</p>
              <Button variant="outline" asChild className="mt-4">
                <Link href="/blogs">{t('exploreAll')}</Link>
              </Button>
            </Card>
          ) : (
            <div className="space-y-8">
              {featuredPost && (
                <BlogCard post={featuredPost} featured readMoreLabel={t('readMore')} />
              )}

              {restPosts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {restPosts.map((post) => (
                    <BlogCard key={post.id} post={post} readMoreLabel={t('readMore')} />
                  ))}
                </div>
              )}

              <BlogPagination
                page={page}
                pageSize={PAGE_SIZE}
                total={total}
                query={queryState}
                previousLabel={tCommon('previous')}
                nextLabel={tCommon('next')}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

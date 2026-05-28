import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, Calendar, Clock, XCircle } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { Button } from '@/components/ui/button'
import { blogServerService } from '@/services/blogServerService'
import { prepareBlogContent, stripHtml } from '@/lib/blogContent'
import { resolveMediaUrl } from '@/lib/utils'
import type { BlogPost } from '@/types/blog'
import BlogArticle from './_components/BlogArticle'
import BlogSidebar from './_components/BlogSidebar'
import BlogCommentSection from './_components/BlogCommentSection'
import BlogRelatedPosts from './_components/BlogRelatedPosts'
import BlogEngagementActions from './_components/BlogEngagementActions'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'

interface BlogDetailPageProps {
  params: Promise<{ id: string }>
}

function formatDate(value?: string) {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

function postDescription(post: BlogPost) {
  return (
    post.meta_description ||
    post.short_description ||
    post.brief_description ||
    post.excerpt ||
    stripHtml(post.content).slice(0, 160)
  )
}

function authorName(post: BlogPost) {
  return post.author_name || 'Soundspal Team'
}

async function getPost(slug: string) {
  return blogServerService.getPostBySlug(slug)
}

export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
  const { id } = await params

  try {
    const post = await getPost(id)
    const title = post.meta_title || post.title
    const description = postDescription(post)
    const canonical = post.canonical_url || `${APP_URL}/blogs/${post.slug || id}`
    const image = post.cover_image_url ? resolveMediaUrl(post.cover_image_url) : undefined

    return {
      title,
      description,
      alternates: {
        canonical,
      },
      openGraph: {
        title,
        description,
        url: canonical,
        type: 'article',
        publishedTime: post.published_at,
        modifiedTime: post.updated_at,
        authors: [authorName(post)],
        images: image
          ? [
              {
                url: image,
                width: 1200,
                height: 630,
                alt: post.cover_image_alt || post.title,
              },
            ]
          : undefined,
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: image ? [image] : undefined,
      },
    }
  } catch {
    return {
      title: 'Blog Post',
      description: 'Read Soundspal music industry articles and guides.',
    }
  }
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { id } = await params
  const t = await getTranslations('BlogDetail')

  let post: BlogPost | null = null
  let relatedPosts: BlogPost[] = []
  let error = ''

  try {
    post = await getPost(id)
    if (post.tags?.[0]) {
      const related = await blogServerService.listPosts({
        tag_id: post.tags[0],
        page: 1,
        page_size: 4,
        status: 'published',
      })
      relatedPosts = related.posts.filter((item) => item.id !== post?.id).slice(0, 3)
    }
  } catch (err) {
    console.error('Failed to fetch blog detail:', err)
    error = t('error')
  }

  if (error || !post) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 pt-24">
        <div className="text-center">
          <div className="mb-6 inline-flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <XCircle className="h-10 w-10" />
          </div>
          <h2 className="mb-2 text-2xl font-bold">{t('error')}</h2>
          <p className="mb-8 text-muted-foreground">{error || 'Article not found'}</p>
          <Button asChild variant="outline" className="rounded-full px-8">
            <Link href="/blogs">{t('back')}</Link>
          </Button>
        </div>
      </div>
    )
  }

  const content = prepareBlogContent(post.content || '')
  const shortDesc = postDescription(post)
  const tags = post.tags ?? []
  const canonical = post.canonical_url || `${APP_URL}/blogs/${post.slug || id}`
  const imageUrl = post.cover_image_url ? resolveMediaUrl(post.cover_image_url) : undefined
  const author = authorName(post)
  const authorAvatar = post.author_avatar_url || ''
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: shortDesc,
    image: imageUrl ? [imageUrl] : undefined,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at || post.published_at || post.created_at,
    author: {
      '@type': 'Organization',
      name: author,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Soundspal',
      url: APP_URL,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonical,
    },
  }

  return (
    <div className="min-h-screen pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="relative border-b pt-24 pb-12 md:pt-32 md:pb-16 overflow-hidden bg-linear-to-br from-primary/15 via-primary/8 to-primary/5">
        <div className="absolute inset-0 bg-linear-to-br from-primary/16 via-primary/8 to-transparent" />
        <div className="relative mx-auto w-full max-w-[1200px] px-4 md:px-6 z-10">
          <Link
            href="/blogs"
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('back')}
          </Link>

          <div className="max-w-3xl">
            {tags.length > 0 && (
              <ul className="flex flex-wrap gap-x-4 gap-y-1 mb-5">
                {tags.map((tag) => (
                  <li
                    key={tag}
                    className="text-[11px] font-semibold text-primary uppercase tracking-widest"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}

            <h1 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight">{post.title}</h1>
            {shortDesc && (
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl">
                {shortDesc}
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="w-full bg-linear-to-br from-muted/50 via-muted/30 to-muted/40 relative">
        <div className="mx-auto w-full max-w-[1200px] px-4 md:px-6 py-10 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_272px] gap-12 xl:gap-20">
            <main className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-border/40">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="relative h-9 w-9 shrink-0 rounded-full overflow-hidden bg-muted border border-border/50">
                      {authorAvatar ? (
                        <Image
                          src={resolveMediaUrl(authorAvatar)}
                          alt={author}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-primary text-primary-foreground text-sm font-bold">
                          {author.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground leading-none">{author}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{t('authorInfo')}</p>
                    </div>
                  </div>

                  <span className="w-px h-8 bg-border/50 hidden sm:block" />

                  {post.published_at && (
                    <span className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(post.published_at)}
                    </span>
                  )}

                  <span className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {t('readTime', { minutes: post.read_time || 5 })}
                  </span>
                </div>
              </div>

              {content.html ? (
                <BlogArticle html={content.html} />
              ) : (
                <p className="text-muted-foreground italic">{t('contentUpdating')}</p>
              )}

              <BlogEngagementActions post={post} />
              <BlogCommentSection postId={post.id} />
              <BlogRelatedPosts posts={relatedPosts} />
            </main>

            <aside className="hidden lg:block">
              <BlogSidebar
                authorName={author}
                authorAvatar={authorAvatar}
                authorLabel={t('authorInfo')}
                authorProfileHref={post.author_id ? `/profile/${post.author_id}` : undefined}
                toc={content.toc}
              />
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}

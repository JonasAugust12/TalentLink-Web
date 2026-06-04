import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Clock, XCircle } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { Button } from '@/components/ui/button'
import { blogServerService } from '@/services/blogServerService'
import { prepareBlogContent, stripHtml } from '@/lib/blogContent'
import { resolveMediaUrl } from '@/lib/utils'
import type { BlogPost } from '@/types/blog'
import BlogArticle from './_components/BlogArticle'
import BlogSidebar from './_components/BlogSidebar'
import BlogRelatedPosts from './_components/BlogRelatedPosts'
import BlogInlineCta from './_components/BlogInlineCta'
import BlogReaderInteractions from './_components/BlogReaderInteractions'
import BlogBreadcrumbs from '../_components/BlogBreadcrumbs'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'
const SOUNDSPAL_AUTHOR_AVATAR = '/icon1.png'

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
  return post.author_name || 'Soundspal'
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
  const tBlogs = await getTranslations('BlogsPage')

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

  const imageUrl = post.cover_image_url ? resolveMediaUrl(post.cover_image_url) : undefined
  const content = prepareBlogContent(post.content || '', {
    title: post.title,
  })
  const shortDesc = postDescription(post)
  const tags = post.tags ?? []
  const canonical = post.canonical_url || `${APP_URL}/blogs/${post.slug || id}`
  const author = authorName(post)
  const authorAvatar = post.author_avatar_url || SOUNDSPAL_AUTHOR_AVATAR
  const jsonLd = [
    {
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
        logo: {
          '@type': 'ImageObject',
          url: `${APP_URL}/icon1.png`,
        },
      },
      articleSection: post.topic?.name,
      keywords: tags.length > 0 ? tags.join(', ') : undefined,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonical,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: APP_URL,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: tBlogs('title'),
          item: `${APP_URL}/blogs`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: post.title,
          item: canonical,
        },
      ],
    },
  ]

  return (
    <div className="min-h-screen pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="relative border-b pt-24 pb-10 md:pt-32 md:pb-14 overflow-hidden bg-linear-to-br from-primary/15 via-primary/8 to-primary/5">
        <div className="absolute inset-0 bg-linear-to-br from-primary/16 via-primary/8 to-transparent" />
        <div className="relative mx-auto w-full max-w-[1200px] px-4 md:px-6 z-10">
          <BlogBreadcrumbs
            items={[{ label: tBlogs('title'), href: '/blogs' }, { label: post.title }]}
          />

          <div className="max-w-4xl">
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

            <h1 className="max-w-4xl text-3xl md:text-5xl font-bold mb-5 tracking-tight leading-tight">
              {post.title}
            </h1>
            {shortDesc && (
              <p className="text-base md:text-xl text-muted-foreground leading-relaxed max-w-3xl">
                {shortDesc}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2.5">
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border/50 bg-muted">
                  {authorAvatar ? (
                    <Image
                      src={resolveMediaUrl(authorAvatar)}
                      alt={author}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-primary text-sm font-bold text-primary-foreground">
                      {author.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <span className="font-medium text-foreground">{author}</span>
              </div>
              {post.published_at && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {formatDate(post.published_at)}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {t('readTime', { minutes: post.read_time || 5 })}
              </span>
            </div>
          </div>

          {imageUrl && (
            <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-lg border border-border/60 bg-muted shadow-sm">
              <Image
                src={imageUrl}
                alt={post.cover_image_alt || post.title}
                fill
                priority
                sizes="(min-width: 1200px) 1200px, 100vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </section>

      <div className="w-full bg-linear-to-br from-muted/50 via-muted/30 to-muted/40 relative">
        <div className="mx-auto w-full max-w-[1180px] px-4 md:px-6 py-12 md:py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,760px)_300px] gap-12 xl:gap-20">
            <main className="min-w-0">
              <BlogInlineCta
                eyebrow={t('ctaGuide.eyebrow')}
                title={t('ctaGuide.title')}
                description={t('ctaGuide.description')}
                primaryLabel={t('ctaGuide.primary')}
                primaryHref="/jobs"
                secondaryLabel={t('ctaGuide.secondary')}
                secondaryHref="/discovery"
                imageUrl={imageUrl || '/images/job/default-job.jpg'}
                imageAlt={post.cover_image_alt || post.title}
                className="mb-16 mt-0"
              />

              {content.html ? (
                <BlogArticle html={content.html} />
              ) : (
                <p className="text-muted-foreground italic">{t('contentUpdating')}</p>
              )}

              <BlogInlineCta
                eyebrow={t('ctaPlatform.eyebrow')}
                title={t('ctaPlatform.title')}
                description={t('ctaPlatform.description')}
                primaryLabel={t('ctaPlatform.primary')}
                primaryHref="/auth/signup"
                secondaryLabel={t('ctaPlatform.secondary')}
                secondaryHref="/jobs/post"
                imageUrl="/images/job/default-job.jpg"
                imageAlt="Soundspal creative talent platform"
                tone="platform"
              />

              <BlogReaderInteractions post={post} />
              <BlogRelatedPosts posts={relatedPosts} />
            </main>

            <aside className="hidden lg:block">
              <BlogSidebar
                authorName={author}
                authorAvatar={authorAvatar}
                authorLabel={t('authorInfo')}
                toc={content.toc}
              />
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}

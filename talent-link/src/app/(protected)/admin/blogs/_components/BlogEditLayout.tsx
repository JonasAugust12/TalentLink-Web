'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Eye, Loader2 } from 'lucide-react'

import { createBlogSlug } from '@/lib/blogAdmin'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

import { BlogRichEditor } from './BlogRichEditor'

export function BlogEditLoading() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center text-muted-foreground">
      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
      Loading post...
    </div>
  )
}

export function BlogEditNotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <Card className="w-full max-w-xl border-border/50 bg-card/70 backdrop-blur-sm">
        <CardContent className="p-8 text-center">
          <p className="mb-5 text-muted-foreground">Blog post not found.</p>
          <Button variant="outline" asChild>
            <Link href="/admin/blogs">Back to blogs</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export function BlogEditHeader({
  title,
  slug,
  updatedAt,
  isPublished,
  publishing,
  deleting,
  onPublish,
}: {
  title: string
  slug: string
  updatedAt?: string
  isPublished: boolean
  publishing: boolean
  deleting: boolean
  onPublish: () => void
}) {
  return (
    <div className="sticky top-0 z-20 border-b border-[#E7E7E7] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 py-3 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="ghost" size="sm" asChild className="rounded-full">
            <Link href="/admin/blogs">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back
            </Link>
          </Button>
          <p className="truncate text-sm text-[#64748B]">
            {title || 'Untitled draft'} - Last saved {updatedAt ? 'recently' : 'just now'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {slug ? (
            <Button variant="outline" className="rounded-full border-[#E7E7E7]" asChild>
              <Link href={`/blogs/${slug}`} target="_blank">
                <Eye className="mr-1 h-4 w-4" />
                Preview
              </Link>
            </Button>
          ) : null}
          <Button
            className="rounded-full bg-[#7D3BED] hover:bg-[#6c30d6]"
            onClick={onPublish}
            disabled={isPublished || publishing || deleting}
          >
            {publishing ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}
            {isPublished ? 'Published' : 'Publish'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function BlogEditMain({
  cover,
  coverImageAlt,
  title,
  slug,
  shortDescription,
  contentHtml,
  onUploadMedia,
  onTitleChange,
  onSlugChange,
  onShortDescriptionChange,
  onContentChange,
}: {
  cover?: string
  coverImageAlt: string
  title: string
  slug: string
  shortDescription: string
  contentHtml: string
  onUploadMedia?: (
    file: File,
    options?: { alt_text?: string; caption?: string },
  ) => Promise<string>
  onTitleChange: (value: string) => void
  onSlugChange: (value: string) => void
  onShortDescriptionChange: (value: string) => void
  onContentChange: (value: string) => void
}) {
  return (
    <main className="space-y-6">
      <div className="relative h-72 w-full overflow-hidden rounded-3xl bg-[#F8F9FA]">
        {cover ? (
          <Image src={cover} alt={coverImageAlt || title} fill className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#64748B]">
            No cover image
          </div>
        )}
      </div>

      <Input
        value={title}
        onChange={(event) => onTitleChange(event.target.value)}
        placeholder="Article title"
        className="h-auto min-h-16 border-0 bg-transparent px-0 text-3xl font-semibold shadow-none placeholder:text-[#d3d3d3] focus-visible:ring-0 md:text-5xl"
      />

      <div className="grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-2">
          <Label htmlFor="slug" className="text-xs uppercase tracking-wide text-[#64748B]">
            Slug
          </Label>
          <Input
            id="slug"
            value={slug}
            onChange={(event) => onSlugChange(createBlogSlug(event.target.value))}
            placeholder="music-online-income-guide"
            className="h-11 rounded-xl border-[#E7E7E7] bg-[#F8F9FA] text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="shortDescription"
            className="text-xs uppercase tracking-wide text-[#64748B]"
          >
            Short description
          </Label>
          <Input
            id="shortDescription"
            value={shortDescription}
            onChange={(event) => onShortDescriptionChange(event.target.value)}
            placeholder="Short description..."
            className="h-11 rounded-xl border-[#E7E7E7] bg-[#F8F9FA] text-sm"
          />
        </div>
      </div>

      <BlogRichEditor
        contentHtml={contentHtml}
        title={title}
        onChange={onContentChange}
        onUploadMedia={onUploadMedia}
      />
    </main>
  )
}

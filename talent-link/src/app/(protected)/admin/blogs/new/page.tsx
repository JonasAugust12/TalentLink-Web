'use client'

import type { FormEvent } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'

import { blogService } from '@/services/blogService'
import type { CreateBlogPostRequest } from '@/types/blog'
import { createBlogSlug, getBlogEditorialWarnings, plainTextFromHtml } from '@/lib/blogAdmin'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { BlogCreateForm } from '../_components/BlogCreateForm'

export default function AdminBlogNewPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [submitting, setSubmitting] = useState(false)

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [metaTitle, setMetaTitle] = useState('')
  const [metaDescription, setMetaDescription] = useState('')
  const [canonicalUrl, setCanonicalUrl] = useState('')
  const [coverImageAlt, setCoverImageAlt] = useState('')
  const [topicId, setTopicId] = useState('')
  const [visibility, setVisibility] = useState('public')
  const [tagsInput, setTagsInput] = useState('')
  const [content, setContent] = useState('')
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState('')

  const tags = useMemo(
    () =>
      tagsInput
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    [tagsInput],
  )

  const canSubmit = useMemo(() => {
    if (!title.trim()) return false
    if (!slug.trim()) return false
    if (!shortDescription.trim()) return false
    if (!metaTitle.trim()) return false
    if (!metaDescription.trim()) return false
    if (!topicId.trim()) return false
    if (tags.length === 0) return false
    if (plainTextFromHtml(content).length < 20) return false
    return true
  }, [title, slug, shortDescription, metaTitle, metaDescription, topicId, tags.length, content])

  const editorialWarnings = useMemo(
    () =>
      getBlogEditorialWarnings({
        title,
        content,
        shortDescription,
        metaTitle,
        metaDescription,
        coverImageAlt,
      }),
    [title, content, shortDescription, metaTitle, metaDescription, coverImageAlt],
  )

  useEffect(() => {
    return () => {
      if (coverPreview) URL.revokeObjectURL(coverPreview)
    }
  }, [coverPreview])

  const handleTitleChange = (value: string) => {
    setTitle(value)
    setSlug((current) => current || createBlogSlug(value))
    setMetaTitle((current) => current || value.slice(0, 70))
  }

  const handleShortDescriptionChange = (value: string) => {
    setShortDescription(value)
    setMetaDescription((current) => current || value.slice(0, 155))
  }

  const handleCoverFileChange = (file?: File) => {
    if (!file) return
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit) {
      toast.error('Complete the required blog fields before saving.')
      return
    }

    setSubmitting(true)
    try {
      const payload: CreateBlogPostRequest = {
        title: title.trim(),
        content: content.trim(),
        slug: slug.trim(),
        short_description: shortDescription.trim(),
        excerpt: shortDescription.trim(),
        meta_title: metaTitle.trim(),
        meta_description: metaDescription.trim(),
        canonical_url: canonicalUrl.trim() || undefined,
        cover_image_alt: coverImageAlt.trim() || undefined,
        topic_id: topicId.trim(),
        tags,
        status: 'draft',
        visibility,
      }

      const created = await blogService.createPost(payload)
      if (coverFile) {
        await blogService.uploadMedia(created.id, coverFile, {
          alt_text: coverImageAlt.trim() || undefined,
        })
      }

      toast.success('Draft created.')
      router.push(`/admin/blogs/${created.id}/edit`)
    } catch (error) {
      console.error(error)
      toast.error('Unable to create blog post.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen relative">
      <div className="mx-auto w-full max-w-[1100px] px-4 py-10 md:px-6">
        <Button variant="ghost" asChild className="mb-6 -ml-2">
          <Link href="/admin/blogs">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to blogs
          </Link>
        </Button>

        <Card className="border-border/50 bg-card/70 shadow-lg backdrop-blur-sm">
          <CardHeader className="border-b border-border/60">
            <CardTitle className="text-2xl font-semibold">Create Blog Post</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <BlogCreateForm
              fileInputRef={fileInputRef}
              submitting={submitting}
              canSubmit={canSubmit}
              title={title}
              slug={slug}
              shortDescription={shortDescription}
              metaTitle={metaTitle}
              metaDescription={metaDescription}
              canonicalUrl={canonicalUrl}
              coverImageAlt={coverImageAlt}
              topicId={topicId}
              visibility={visibility}
              tagsInput={tagsInput}
              content={content}
              coverPreview={coverPreview}
              editorialWarnings={editorialWarnings}
              onSubmit={handleSubmit}
              onTitleChange={handleTitleChange}
              onSlugChange={setSlug}
              onShortDescriptionChange={handleShortDescriptionChange}
              onMetaTitleChange={setMetaTitle}
              onMetaDescriptionChange={setMetaDescription}
              onCanonicalUrlChange={setCanonicalUrl}
              onCoverImageAltChange={setCoverImageAlt}
              onTopicIdChange={setTopicId}
              onVisibilityChange={setVisibility}
              onTagsInputChange={setTagsInput}
              onContentChange={setContent}
              onCoverFileChange={handleCoverFileChange}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

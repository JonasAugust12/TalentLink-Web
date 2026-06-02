'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { blogService } from '@/services/blogService'
import type { BlogPost, BlogVersion, UpdateBlogPostRequest } from '@/types/blog'
import { createBlogSlug, getBlogEditorialWarnings } from '@/lib/blogAdmin'
import { resolveMediaUrl } from '@/lib/utils'

export function useAdminBlogEditor(id: string) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [post, setPost] = useState<BlogPost | null>(null)
  const [versions, setVersions] = useState<BlogVersion[]>([])
  const [loadingVersions, setLoadingVersions] = useState(false)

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
  const [contentHtml, setContentHtml] = useState('')

  const loadVersionsForPost = useCallback(async (postId: string, silent = false) => {
    setLoadingVersions(true)
    try {
      const res = await blogService.getVersions(postId)
      setVersions(Array.isArray(res.versions) ? res.versions : [])
    } catch (error) {
      console.error(error)
      if (!silent) toast.error('Unable to load version history.')
    } finally {
      setLoadingVersions(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const run = async () => {
      if (!id) return
      try {
        setLoading(true)
        const data = await blogService.getPostById(id)
        if (!active) return
        setPost(data)
        setTitle(data.title || '')
        setSlug(data.slug || '')
        setShortDescription(data.short_description || data.brief_description || '')
        setMetaTitle(data.meta_title || data.title || '')
        setMetaDescription(
          data.meta_description || data.short_description || data.brief_description || '',
        )
        setCanonicalUrl(data.canonical_url || '')
        setCoverImageAlt(data.cover_image_alt || '')
        setTopicId(data.topic_id || '')
        setVisibility(data.visibility || 'public')
        setTagsInput(Array.isArray(data.tags) ? data.tags.join(', ') : '')
        setContentHtml(data.content || '')
        void loadVersionsForPost(data.id, true)
      } catch (error) {
        console.error(error)
        toast.error('Unable to load blog post.')
      } finally {
        if (active) setLoading(false)
      }
    }
    run()
    return () => {
      active = false
    }
  }, [id, loadVersionsForPost])

  const canSave = useMemo(() => {
    const plain = contentHtml.replace(/<[^>]*>/g, '').trim()
    return Boolean(title.trim() && slug.trim() && plain.length >= 20)
  }, [title, slug, contentHtml])

  const editorialWarnings = useMemo(
    () =>
      getBlogEditorialWarnings({
        title,
        content: contentHtml,
        shortDescription,
        metaTitle,
        metaDescription,
        coverImageAlt,
      }),
    [title, contentHtml, shortDescription, metaTitle, metaDescription, coverImageAlt],
  )

  const status = (post?.status || 'draft').toLowerCase()
  const isPublished = status === 'published'
  const cover = post?.cover_image_url ? resolveMediaUrl(post.cover_image_url) : ''

  const handleTitleChange = (value: string) => {
    setTitle(value)
    setSlug((current) => current || createBlogSlug(value))
    setMetaTitle((current) => current || value.slice(0, 70))
  }

  const handleShortDescriptionChange = (value: string) => {
    setShortDescription(value)
    setMetaDescription((current) => current || value.slice(0, 155))
  }

  const handleSave = async () => {
    if (!post) return
    if (!canSave) {
      toast.error('Add a title, slug, and at least 20 characters of body content.')
      return
    }

    setSaving(true)
    try {
      const tags = tagsInput
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)

      const payload: UpdateBlogPostRequest = {
        title: title.trim(),
        slug: slug.trim(),
        short_description: shortDescription.trim() || undefined,
        excerpt: shortDescription.trim() || undefined,
        meta_title: metaTitle.trim() || undefined,
        meta_description: metaDescription.trim() || undefined,
        canonical_url: canonicalUrl.trim() || undefined,
        cover_image_alt: coverImageAlt.trim() || undefined,
        topic_id: topicId.trim() || undefined,
        tags: tags.length > 0 ? tags : undefined,
        visibility,
      }

      const updated = await blogService.updatePost(post.id, payload)
      const contentPayload = contentHtml.trim()
      if (contentPayload) await blogService.updateContent(post.id, contentPayload)

      setPost((prev) => ({
        ...(prev || updated),
        ...updated,
        ...payload,
        status: updated.status || prev?.status || post.status,
        content: contentPayload,
      }))
      toast.success('Post saved.')
      void loadVersionsForPost(post.id, true)
    } catch (error) {
      console.error(error)
      toast.error('Unable to save post.')
    } finally {
      setSaving(false)
    }
  }

  const handlePublish = async () => {
    if (!post) return
    setPublishing(true)
    try {
      const updated = await blogService.publish(post.id)
      setPost((prev) => ({ ...(prev || updated), ...updated }))
      toast.success('Post published.')
    } catch (error) {
      console.error(error)
      toast.error('Unable to publish post.')
    } finally {
      setPublishing(false)
    }
  }

  const handleDelete = async () => {
    if (!post) return
    setDeleting(true)
    try {
      await blogService.deletePost(post.id)
      toast.success('Post deleted.')
      router.push('/admin/blogs')
    } catch (error) {
      console.error(error)
      toast.error('Unable to delete post.')
    } finally {
      setDeleting(false)
    }
  }

  const handleSelectCover = async (file?: File) => {
    if (!post || !file) return
    setUploading(true)
    try {
      const res = await blogService.uploadMedia(post.id, file, {
        alt_text: coverImageAlt.trim() || undefined,
      })
      const url = res?.url || res?.file_url
      if (url) {
        setPost((prev) =>
          prev
            ? {
                ...prev,
                cover_image_url: url,
                cover_image_alt: coverImageAlt,
                media: [
                  ...(prev.media || []),
                  {
                    id: `local-media-${Date.now()}`,
                    media_type: 'image',
                    url,
                    post_id: prev.id,
                    alt_text: coverImageAlt,
                  },
                ],
              }
            : prev,
        )
      }
      toast.success('Cover uploaded.')
    } catch (error) {
      console.error(error)
      toast.error('Unable to upload cover.')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleUploadBodyMedia = async (
    file: File,
    options?: { alt_text?: string; caption?: string },
  ) => {
    if (!post) throw new Error('Create the post before uploading body media.')

    const res = await blogService.uploadMedia(post.id, file, options)
    const url = res?.url || res?.file_url
    if (!url) throw new Error('Upload completed but no media URL was returned.')

    if (res.post) {
      setPost((prev) =>
        prev
          ? {
              ...prev,
              ...res.post,
              content: contentHtml,
              status: res.post?.status || prev.status,
            }
          : res.post || prev,
      )
    }

    return resolveMediaUrl(url)
  }

  const loadVersions = async () => {
    if (!post) return
    await loadVersionsForPost(post.id)
  }

  return {
    fileInputRef,
    loading,
    saving,
    publishing,
    deleting,
    uploading,
    post,
    versions,
    loadingVersions,
    title,
    slug,
    shortDescription,
    metaTitle,
    metaDescription,
    canonicalUrl,
    coverImageAlt,
    topicId,
    visibility,
    tagsInput,
    contentHtml,
    canSave,
    editorialWarnings,
    status,
    isPublished,
    cover,
    setSlug,
    setMetaTitle,
    setMetaDescription,
    setCanonicalUrl,
    setCoverImageAlt,
    setTopicId,
    setVisibility,
    setTagsInput,
    setContentHtml,
    handleTitleChange,
    handleShortDescriptionChange,
    handleSave,
    handlePublish,
    handleDelete,
    handleSelectCover,
    handleUploadBodyMedia,
    loadVersions,
  }
}

'use client'

import type { FormEvent, RefObject } from 'react'
import Link from 'next/link'
import { Loader2, Save } from 'lucide-react'

import { createBlogSlug } from '@/lib/blogAdmin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

import { BlogCoverPanel } from './BlogCoverPanel'
import { BlogEditorialChecks } from './BlogEditorialChecks'
import { BlogSeoFields } from './BlogSeoFields'

interface BlogCreateFormProps {
  fileInputRef: RefObject<HTMLInputElement | null>
  submitting: boolean
  canSubmit: boolean
  title: string
  slug: string
  shortDescription: string
  metaTitle: string
  metaDescription: string
  canonicalUrl: string
  coverImageAlt: string
  topicId: string
  visibility: string
  tagsInput: string
  content: string
  coverPreview: string
  editorialWarnings: string[]
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onTitleChange: (value: string) => void
  onSlugChange: (value: string) => void
  onShortDescriptionChange: (value: string) => void
  onMetaTitleChange: (value: string) => void
  onMetaDescriptionChange: (value: string) => void
  onCanonicalUrlChange: (value: string) => void
  onCoverImageAltChange: (value: string) => void
  onTopicIdChange: (value: string) => void
  onVisibilityChange: (value: string) => void
  onTagsInputChange: (value: string) => void
  onContentChange: (value: string) => void
  onCoverFileChange: (file?: File) => void
}

export function BlogCreateForm(props: BlogCreateFormProps) {
  return (
    <form className="space-y-8" onSubmit={props.onSubmit}>
      <section className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={props.title}
            onChange={(event) => props.onTitleChange(event.target.value)}
            placeholder="How musicians can build a reliable online income"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="slug">Slug *</Label>
          <Input
            id="slug"
            value={props.slug}
            onChange={(event) => props.onSlugChange(createBlogSlug(event.target.value))}
            placeholder="music-online-income-guide"
            required
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="shortDescription">Short description *</Label>
          <Input
            id="shortDescription"
            value={props.shortDescription}
            onChange={(event) => props.onShortDescriptionChange(event.target.value)}
            placeholder="A concise summary for cards, search previews, and article intros."
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="topicId">Topic *</Label>
          <Input
            id="topicId"
            value={props.topicId}
            onChange={(event) => props.onTopicIdChange(event.target.value)}
            placeholder="music-business"
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="visibility">Visibility</Label>
          <Select value={props.visibility} onValueChange={props.onVisibilityChange}>
            <SelectTrigger id="visibility">
              <SelectValue placeholder="Select visibility" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="public">Public</SelectItem>
              <SelectItem value="unlisted">Unlisted</SelectItem>
              <SelectItem value="private">Private</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="tagsInput">Tags *</Label>
          <Input
            id="tagsInput"
            value={props.tagsInput}
            onChange={(event) => props.onTagsInputChange(event.target.value)}
            placeholder="music business, freelancing, streaming"
            required
          />
          <p className="text-xs text-muted-foreground">Separate tags with commas.</p>
        </div>
      </section>

      <BlogSeoFields
        title={props.title}
        shortDescription={props.shortDescription}
        metaTitle={props.metaTitle}
        metaDescription={props.metaDescription}
        canonicalUrl={props.canonicalUrl}
        onMetaTitleChange={props.onMetaTitleChange}
        onMetaDescriptionChange={props.onMetaDescriptionChange}
        onCanonicalUrlChange={props.onCanonicalUrlChange}
        required
      />

      <div className="space-y-2">
        <Label htmlFor="content">Article body *</Label>
        <Textarea
          id="content"
          value={props.content}
          onChange={(event) => props.onContentChange(event.target.value)}
          placeholder="<p>Intro paragraph...</p>&#10;<h2>1. First section</h2>&#10;<p>Section content...</p>"
          rows={12}
          minLength={20}
          required
        />
        {props.content.trim().length > 0 && props.content.trim().length < 20 && (
          <p className="text-xs text-destructive">
            Content must be at least 20 characters ({props.content.trim().length}/20).
          </p>
        )}
      </div>

      <BlogCoverPanel
        inputRef={props.fileInputRef}
        coverSrc={props.coverPreview}
        coverImageAlt={props.coverImageAlt}
        onCoverImageAltChange={props.onCoverImageAltChange}
        onFileChange={props.onCoverFileChange}
      />

      <BlogEditorialChecks content={props.content} warnings={props.editorialWarnings} />

      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <Button type="button" variant="outline" className="w-full sm:flex-1" asChild>
          <Link href="/admin/blogs">Cancel</Link>
        </Button>
        <Button
          type="submit"
          className="w-full sm:flex-1"
          disabled={!props.canSubmit || props.submitting}
        >
          {props.submitting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Create draft
        </Button>
      </div>
    </form>
  )
}

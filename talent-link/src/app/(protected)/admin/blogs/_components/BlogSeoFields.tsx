'use client'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface BlogSeoFieldsProps {
  title?: string
  shortDescription?: string
  metaTitle: string
  metaDescription: string
  canonicalUrl: string
  onMetaTitleChange: (value: string) => void
  onMetaDescriptionChange: (value: string) => void
  onCanonicalUrlChange: (value: string) => void
  required?: boolean
  compact?: boolean
}

export function BlogSeoFields({
  title,
  shortDescription,
  metaTitle,
  metaDescription,
  canonicalUrl,
  onMetaTitleChange,
  onMetaDescriptionChange,
  onCanonicalUrlChange,
  required = false,
  compact = false,
}: BlogSeoFieldsProps) {
  const descriptionInput = compact ? (
    <Textarea
      id="metaDescription"
      value={metaDescription}
      onChange={(event) => onMetaDescriptionChange(event.target.value)}
      maxLength={160}
      required={required}
      className="min-h-24 bg-white border-[#E7E7E7]"
      placeholder="Search result description"
    />
  ) : (
    <Input
      id="metaDescription"
      value={metaDescription}
      onChange={(event) => onMetaDescriptionChange(event.target.value)}
      maxLength={160}
      required={required}
      placeholder="SEO description shown in search results"
    />
  )

  return (
    <div className={compact ? 'space-y-3' : 'grid gap-6 md:grid-cols-2'}>
      <div className="space-y-2">
        <Label htmlFor="metaTitle">Meta title {required ? '*' : null}</Label>
        <Input
          id="metaTitle"
          value={metaTitle}
          onChange={(event) => onMetaTitleChange(event.target.value)}
          maxLength={70}
          required={required}
          className={compact ? 'bg-white border-[#E7E7E7]' : undefined}
          placeholder="SEO title shown in search results"
        />
        <p className="text-xs text-muted-foreground">{metaTitle.length}/70</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="metaDescription">Meta description {required ? '*' : null}</Label>
        {descriptionInput}
        <p className="text-xs text-muted-foreground">{metaDescription.length}/160</p>
      </div>

      <div className="space-y-2 md:col-span-2">
        <Label htmlFor="canonicalUrl">Canonical URL</Label>
        <Input
          id="canonicalUrl"
          value={canonicalUrl}
          onChange={(event) => onCanonicalUrlChange(event.target.value)}
          className={compact ? 'bg-white border-[#E7E7E7]' : undefined}
          placeholder="https://soundspal.com/blogs/article-slug"
        />
      </div>

      {compact && (
        <div className="rounded-xl bg-white p-3">
          <p className="line-clamp-1 text-sm font-medium text-[#1E1E1E]">
            {metaTitle || title || 'Search title preview'}
          </p>
          <p className="mt-1 line-clamp-2 text-xs text-[#64748B]">
            {metaDescription || shortDescription || 'Search description preview'}
          </p>
        </div>
      )}
    </div>
  )
}

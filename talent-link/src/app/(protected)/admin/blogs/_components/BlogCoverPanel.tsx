'use client'

import type { RefObject } from 'react'
import Image from 'next/image'
import { ImagePlus, Loader2, Upload } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface BlogCoverPanelProps {
  inputRef: RefObject<HTMLInputElement | null>
  coverSrc?: string
  coverImageAlt: string
  onCoverImageAltChange: (value: string) => void
  onFileChange: (file?: File) => void
  uploading?: boolean
  compact?: boolean
}

export function BlogCoverPanel({
  inputRef,
  coverSrc,
  coverImageAlt,
  onCoverImageAltChange,
  onFileChange,
  uploading = false,
  compact = false,
}: BlogCoverPanelProps) {
  return (
    <div className={compact ? 'space-y-3' : 'space-y-2'}>
      {!compact && <Label>Cover image</Label>}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        className="hidden"
        onChange={(event) => onFileChange(event.target.files?.[0])}
      />

      <div
        className={
          compact
            ? 'space-y-3'
            : 'flex flex-col gap-3 rounded-xl border border-dashed border-border/70 p-4'
        }
      >
        <div
          className={
            compact
              ? 'relative aspect-square overflow-hidden rounded-xl border border-[#E7E7E7] bg-white'
              : 'relative flex h-52 items-center justify-center overflow-hidden rounded-lg bg-muted/60 text-sm text-muted-foreground'
          }
        >
          {coverSrc ? (
            <Image
              src={coverSrc}
              alt={coverImageAlt || 'Cover preview'}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 border border-dashed border-primary/25 bg-primary/5 px-4 text-center text-muted-foreground">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <ImagePlus className="h-5 w-5" />
              </div>
              <span className="text-sm font-medium">No cover image selected</span>
              <span className="text-xs">
                Upload a 16:9 editorial image for article cards and SEO.
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="coverImageAlt">Cover alt text</Label>
          <Input
            id="coverImageAlt"
            value={coverImageAlt}
            onChange={(event) => onCoverImageAltChange(event.target.value)}
            className={compact ? 'bg-white border-[#E7E7E7]' : undefined}
            placeholder="Describe the cover image for accessibility and SEO"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={compact ? 'w-full rounded-xl border-[#E7E7E7]' : 'w-full md:w-fit'}
        >
          {uploading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-2 h-4 w-4" />
          )}
          {coverSrc ? 'Change cover' : 'Choose cover'}
        </Button>
      </div>
    </div>
  )
}

'use client'

import type { RefObject } from 'react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

import { BlogCoverPanel } from './BlogCoverPanel'

export function BlogCoverEditPanel({
  inputRef,
  coverSrc,
  coverImageAlt,
  uploading,
  onCoverImageAltChange,
  onFileChange,
}: {
  inputRef: RefObject<HTMLInputElement | null>
  coverSrc?: string
  coverImageAlt: string
  uploading: boolean
  onCoverImageAltChange: (value: string) => void
  onFileChange: (file?: File) => void
}) {
  return (
    <Card className="bg-[#F8F9FA] border-[#E7E7E7] rounded-2xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs tracking-wide uppercase text-[#64748B]">
          Cover Image
        </CardTitle>
      </CardHeader>
      <CardContent>
        <BlogCoverPanel
          inputRef={inputRef}
          coverSrc={coverSrc}
          coverImageAlt={coverImageAlt}
          onCoverImageAltChange={onCoverImageAltChange}
          onFileChange={onFileChange}
          uploading={uploading}
          compact
        />
      </CardContent>
    </Card>
  )
}

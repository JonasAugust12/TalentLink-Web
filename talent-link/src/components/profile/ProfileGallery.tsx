'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Grid3x3, Images } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { resolveMediaUrl } from '@/lib/utils'
import type { Media } from '@/types/media'
import { ProfileEmptyState } from './ProfileEmptyState'
import { ProfileSection } from './ProfileSection'

interface ProfileGalleryProps {
  title: string
  emptyMessage: string
  gallery: Media[]
  loading?: boolean
  viewAllLabel: string
  moreLabel: string
  modalTitle: string
  modalDescription: string
}

export function ProfileGallery({
  title,
  emptyMessage,
  gallery,
  loading = false,
  viewAllLabel,
  moreLabel,
  modalTitle,
  modalDescription,
}: ProfileGalleryProps) {
  const [open, setOpen] = useState(false)
  const preview = gallery.slice(0, 6)

  return (
    <>
      <ProfileSection
        title={title}
        framed={!loading && gallery.length === 0}
        action={
          !loading && gallery.length > 6 ? (
            <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="gap-2">
              <Grid3x3 className="h-4 w-4" />
              {viewAllLabel}
            </Button>
          ) : null
        }
      >
        {loading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="aspect-square rounded-lg" />
            ))}
          </div>
        ) : gallery.length === 0 ? (
          <ProfileEmptyState icon={Images} message={emptyMessage} />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {preview.map((media) => (
              <button
                key={media.id}
                type="button"
                className="relative aspect-square overflow-hidden rounded-lg bg-muted text-left transition-opacity hover:opacity-90"
                onClick={() => setOpen(true)}
              >
                <Image
                  unoptimized
                  src={`${resolveMediaUrl(media.file_url)}?v=${media.updated_at ?? ''}`}
                  alt={media.file_name || title}
                  fill
                  sizes="(max-width: 1024px) 50vw, 180px"
                  className="object-cover"
                />
              </button>
            ))}
            {gallery.length > 6 ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOpen(true)}
                className="col-span-2"
              >
                {moreLabel}
              </Button>
            ) : null}
          </div>
        )}
      </ProfileSection>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[95vh] w-[95vw] max-w-7xl overflow-y-auto p-6">
          <DialogHeader>
            <DialogTitle>{modalTitle}</DialogTitle>
            <DialogDescription>{modalDescription}</DialogDescription>
          </DialogHeader>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
            {gallery.map((media) => (
              <div
                key={media.id}
                className="relative aspect-square overflow-hidden rounded-lg bg-muted"
              >
                <Image
                  unoptimized
                  src={`${resolveMediaUrl(media.file_url)}?v=${media.updated_at ?? ''}`}
                  alt={media.file_name || title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

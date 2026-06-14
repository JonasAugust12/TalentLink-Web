'use client'

import { useRef, type ChangeEventHandler } from 'react'
import Image from 'next/image'
import { Camera, Loader2, Save, UploadCloud, X } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { resolveMediaUrl } from '@/lib/utils'
import type { Media } from '@/types/media'

import { ProfileEditorSectionCard } from './ProfileEditorSectionCard'

interface ProfileEditorPhotosTabProps {
  avatarPreviewUrl: string | null
  avatarUrl: string | null
  cacheBust: number
  coverPreviewUrl: string | null
  coverUrl: string | null
  deletingId: string | null
  emptyGalleryText: string
  gallery: Media[]
  galleryDescription: string
  hasPendingImages: boolean
  onAddGallery: ChangeEventHandler<HTMLInputElement>
  onAvatarFileChange: ChangeEventHandler<HTMLInputElement>
  onCoverFileChange: ChangeEventHandler<HTMLInputElement>
  onDeleteMedia: (id: string) => void
  onSaveImages: () => void | Promise<void>
  savingImages: boolean
  uploadingGallery: boolean
}

function getVersionedMediaUrl(url: string | null, version: string | number) {
  const resolvedUrl = resolveMediaUrl(url)
  if (!resolvedUrl) return ''

  const separator = resolvedUrl.includes('?') ? '&' : '?'
  return `${resolvedUrl}${separator}v=${encodeURIComponent(version)}`
}

export function ProfileEditorPhotosTab({
  avatarPreviewUrl,
  avatarUrl,
  cacheBust,
  coverPreviewUrl,
  coverUrl,
  deletingId,
  emptyGalleryText,
  gallery,
  galleryDescription,
  hasPendingImages,
  onAddGallery,
  onAvatarFileChange,
  onCoverFileChange,
  onDeleteMedia,
  onSaveImages,
  savingImages,
  uploadingGallery,
}: ProfileEditorPhotosTabProps) {
  const tProfile = useTranslations('Profile')
  const galleryInputRef = useRef<HTMLInputElement>(null)

  return (
    <>
      <ProfileEditorSectionCard
        title={tProfile('editor.profilePhotos')}
        description={tProfile('editor.profilePhotosDesc')}
        action={
          <Button onClick={onSaveImages} disabled={savingImages || !hasPendingImages}>
            {savingImages ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {savingImages ? tProfile('editor.saving') : tProfile('editor.savePhotos')}
          </Button>
        }
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <Label>{tProfile('editor.profilePicture')}</Label>
            <div className="flex items-center gap-4 rounded-lg border p-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border bg-muted">
                {avatarPreviewUrl || avatarUrl ? (
                  <Image
                    unoptimized
                    src={avatarPreviewUrl || getVersionedMediaUrl(avatarUrl, cacheBust)}
                    alt="Avatar preview"
                    width={80}
                    height={80}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Camera className="mx-auto my-5 h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <label className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                {tProfile('editor.avatarFileDesc')}
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  className="hidden"
                  onChange={onAvatarFileChange}
                />
              </label>
            </div>
          </div>

          <div className="space-y-3">
            <Label>{tProfile('editor.coverPhoto')}</Label>
            <div className="flex items-center gap-4 rounded-lg border p-4">
              <div className="h-20 w-32 shrink-0 overflow-hidden rounded-lg border bg-muted">
                {coverPreviewUrl || coverUrl ? (
                  <Image
                    unoptimized
                    src={coverPreviewUrl || getVersionedMediaUrl(coverUrl, cacheBust)}
                    alt="Cover preview"
                    width={160}
                    height={100}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Camera className="mx-auto my-5 h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <label className="flex min-w-0 flex-1 cursor-pointer flex-col gap-1 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                {tProfile('editor.coverFileDesc')}
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  className="hidden"
                  onChange={onCoverFileChange}
                />
              </label>
            </div>
          </div>
        </div>
      </ProfileEditorSectionCard>

      <ProfileEditorSectionCard
        title={tProfile('editor.photoGallery')}
        description={galleryDescription}
        action={
          <>
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              multiple
              className="hidden"
              onChange={onAddGallery}
              disabled={uploadingGallery}
            />
            <Button
              type="button"
              variant="outline"
              disabled={uploadingGallery}
              onClick={() => galleryInputRef.current?.click()}
            >
              {uploadingGallery ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <UploadCloud className="mr-2 h-4 w-4" />
              )}
              {uploadingGallery ? tProfile('editor.uploading') : tProfile('editor.addPhotos')}
            </Button>
          </>
        }
      >
        {gallery.length === 0 ? (
          <p className="text-sm text-muted-foreground">{emptyGalleryText}</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {gallery
              .filter((media) => media.file_url)
              .map((media) => (
                <div key={media.id} className="group relative overflow-hidden rounded-lg border">
                  <Image
                    unoptimized
                    src={getVersionedMediaUrl(media.file_url, media.updated_at ?? '')}
                    alt={media.file_name || 'Gallery image'}
                    width={300}
                    height={300}
                    className="h-44 w-full object-cover"
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    aria-label={tProfile('editor.deleteImageTitle')}
                    onClick={() => onDeleteMedia(media.id)}
                    disabled={deletingId === media.id}
                    className="absolute right-2 top-2 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                  >
                    <X className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
          </div>
        )}
      </ProfileEditorSectionCard>
    </>
  )
}

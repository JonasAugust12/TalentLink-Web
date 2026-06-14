'use client'

import type { ChangeEventHandler } from 'react'
import Image from 'next/image'
import { Camera, Loader2, Save, UploadCloud } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

import { getVersionedProfileMediaUrl } from './profileEditorHelpers'

interface ProfileEditorIdentityCardProps {
  avatarPreviewUrl: string | null
  avatarUrl: string | null
  cacheBust: number
  coverPreviewUrl: string | null
  coverUrl: string | null
  hasPendingImages: boolean
  location: string
  locationFallback: string
  name: string
  onAvatarFileChange: ChangeEventHandler<HTMLInputElement>
  onCoverFileChange: ChangeEventHandler<HTMLInputElement>
  onSaveImages: () => void | Promise<void>
  profileLabel: string
  savingImages: boolean
  tags?: string[]
}

const PROFILE_IMAGE_ACCEPT = 'image/jpeg,image/jpg,image/png,image/gif,image/webp'

export function ProfileEditorIdentityCard({
  avatarPreviewUrl,
  avatarUrl,
  cacheBust,
  coverPreviewUrl,
  coverUrl,
  hasPendingImages,
  location,
  locationFallback,
  name,
  onAvatarFileChange,
  onCoverFileChange,
  onSaveImages,
  profileLabel,
  savingImages,
  tags = [],
}: ProfileEditorIdentityCardProps) {
  const tProfile = useTranslations('Profile')

  return (
    <Card>
      <div className="overflow-hidden rounded-lg">
        <div className="relative h-52 w-full">
          <Image
            unoptimized
            src={
              coverPreviewUrl ||
              getVersionedProfileMediaUrl(coverUrl, cacheBust) ||
              '/images/profile/background-default.jpg'
            }
            alt={`${name} cover`}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-background/80 via-background/30 to-transparent" />
          <div className="absolute inset-x-4 top-4 flex justify-end">
            <div className="flex flex-wrap gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-background/90 px-4 py-2 text-sm font-medium shadow-sm">
                <UploadCloud className="h-4 w-4" />
                <span>{tProfile('editor.changeCover')}</span>
                <input
                  type="file"
                  accept={PROFILE_IMAGE_ACCEPT}
                  className="hidden"
                  onChange={onCoverFileChange}
                />
              </label>
              {hasPendingImages ? (
                <Button size="sm" onClick={onSaveImages} disabled={savingImages}>
                  {savingImages ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  {savingImages ? tProfile('editor.saving') : tProfile('editor.savePhotos')}
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        <CardContent className="flex flex-col gap-6 px-6 py-6 md:flex-row md:items-center">
          <div className="relative shrink-0">
            <Image
              unoptimized
              src={
                avatarPreviewUrl ||
                getVersionedProfileMediaUrl(avatarUrl, cacheBust) ||
                '/images/profile/avatar-default.svg'
              }
              alt={name}
              width={128}
              height={128}
              className="h-32 w-32 rounded-lg border-4 border-background object-cover shadow-lg"
            />
            <label className="absolute bottom-2 right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
              <Camera className="h-4 w-4" />
              <span className="sr-only">{tProfile('editor.profilePicture')}</span>
              <input
                type="file"
                accept={PROFILE_IMAGE_ACCEPT}
                className="hidden"
                onChange={onAvatarFileChange}
              />
            </label>
          </div>

          <div className="min-w-0 space-y-2">
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">
                {profileLabel}
              </p>
              <h2 className="break-words text-2xl font-semibold">{name}</h2>
            </div>
            <p className="text-sm text-muted-foreground">{location || locationFallback}</p>
            {tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>
        </CardContent>
      </div>
    </Card>
  )
}

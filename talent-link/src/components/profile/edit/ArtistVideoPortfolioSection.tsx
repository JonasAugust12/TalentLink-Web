'use client'

import { Pencil, Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { VideoItem } from '@/types/video'

import { ProfileEditorSectionCard } from './ProfileEditorSectionCard'

interface ArtistVideoPortfolioSectionProps {
  canAdd?: boolean
  canDelete?: boolean
  canEdit?: boolean
  locale: string
  onAdd?: () => void
  onDelete?: (id: string) => void
  onEdit?: (video: VideoItem) => void
  videos: VideoItem[]
}

export function ArtistVideoPortfolioSection({
  canAdd = true,
  canDelete = true,
  canEdit = true,
  locale,
  onAdd,
  onDelete,
  onEdit,
  videos,
}: ArtistVideoPortfolioSectionProps) {
  const tCommon = useTranslations('Common')
  const tProfile = useTranslations('Profile')

  return (
    <ProfileEditorSectionCard
      title={tProfile('artist.videoPortfolio')}
      description={tProfile('artist.videoPortfolioDesc')}
      action={
        canAdd && onAdd ? (
          <Button type="button" onClick={onAdd}>
            {tProfile('artist.addVideo')}
          </Button>
        ) : undefined
      }
    >
      {videos.length === 0 ? (
        <p className="text-sm text-muted-foreground">{tProfile('artist.noVideos')}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {videos.map((video) => (
            <Card key={video.id} className="overflow-hidden">
              <div className="aspect-video bg-muted">
                <video
                  src={video.video_url}
                  controls
                  preload="metadata"
                  className="h-full w-full object-cover"
                  poster={video.thumbnail_url || undefined}
                />
              </div>
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {video.title || tProfile('editor.noTitle')}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(video.created_at).toLocaleDateString(locale)}
                  </p>
                </div>
                {canEdit || canDelete ? (
                  <div className="flex shrink-0 gap-2">
                    {canEdit && onEdit ? (
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        aria-label={tCommon('edit')}
                        onClick={() => onEdit(video)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    ) : null}
                    {canDelete && onDelete ? (
                      <Button
                        type="button"
                        size="icon"
                        variant="destructive"
                        aria-label={tCommon('delete')}
                        onClick={() => onDelete(video.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </ProfileEditorSectionCard>
  )
}

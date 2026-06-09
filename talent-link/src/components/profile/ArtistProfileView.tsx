'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  BriefcaseBusiness,
  Instagram,
  MapPin,
  MessageCircle,
  MicVocal,
  Music,
  Star,
  Video,
  Youtube,
  Facebook,
} from 'lucide-react'

import { ProfileEmptyState } from '@/components/profile/ProfileEmptyState'
import { ProfileGallery } from '@/components/profile/ProfileGallery'
import { ProfileHero } from '@/components/profile/ProfileHero'
import { ProfileSection } from '@/components/profile/ProfileSection'
import { resolveMediaUrl } from '@/lib/utils'
import type { Experience } from '@/types/experience'
import type { Media } from '@/types/media'
import type { User } from '@/types/user'
import type { VideoItem } from '@/types/video'

interface ArtistProfileViewProps {
  profile: User
  avatarUrl?: string | null
  coverUrl?: string | null
  gallery?: Media[]
  experiences?: Experience[]
  videos?: VideoItem[]
  isOwner: boolean
  onEdit?: () => void
  loadingVideos?: boolean
  loadingExperiences?: boolean
  loadingGallery?: boolean
}

function formatExternalUrl(url: string): string {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  return `https://${url}`
}

export function ArtistProfileView({
  profile,
  avatarUrl,
  coverUrl,
  gallery = [],
  experiences = [],
  videos = [],
  isOwner,
  onEdit,
  loadingVideos = false,
  loadingExperiences = false,
  loadingGallery = false,
}: ArtistProfileViewProps) {
  const t = useTranslations('Profile')
  const tCommon = useTranslations('Common')
  const tOptions = useTranslations('options')

  const displayName = profile.display_name || profile.username
  const location = [profile.city, profile.country].filter(Boolean).join(', ') || '—'
  const briefBio = profile.brief_bio || ''
  const detailBio = profile.detail_bio || ''
  const facebook = profile.facebook_url || ''
  const instagram = profile.instagram_url || ''
  const youtube = profile.youtube_url || ''
  const genres = (profile.genres || []).map((g) => g.name)
  const roleLabel =
    profile.role === 'producer' ? tOptions('roles.producer') : tOptions('roles.singer')
  const roleIcon = profile.role === 'producer' ? Music : MicVocal

  const sortedExperiences = [...experiences].sort((a, b) => {
    const parse = (value?: string | null) => (value ? Date.parse(value) : Number.POSITIVE_INFINITY)
    const endA = parse(a.end_date)
    const endB = parse(b.end_date)
    if (endA !== endB) return endB - endA
    return parse(b.start_date) - parse(a.start_date)
  })

  const heroAction = isOwner ? (
    <Button size="lg" onClick={onEdit} className="w-full md:w-auto">
      {t('artist.editProfile')}
    </Button>
  ) : (
    <Button size="lg" asChild className="w-full md:w-auto">
      <Link href={`/messages?userId=${profile.id}`} className="flex items-center gap-2">
        <MessageCircle className="h-5 w-5" />
        {t('artist.contactCollaboration')}
      </Link>
    </Button>
  )

  return (
    <main className="flex-1 bg-background pb-12">
      <ProfileHero
        avatarAlt={displayName}
        avatarFallback="/images/artist/default-avatar.jpeg"
        avatarUrl={avatarUrl}
        chips={genres}
        coverUrl={coverUrl}
        description={briefBio || t('artist.noHeadline')}
        roleIcon={roleIcon}
        roleLabel={roleLabel}
        title={displayName}
        updatedAt={profile.updated_at}
        action={heroAction}
        stats={[
          { label: t('stats.videos'), value: videos.length },
          { label: t('stats.photos'), value: gallery.length },
          { label: t('stats.experience'), value: experiences.length },
        ]}
        meta={
          <>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-accent text-accent" />—{' '}
              {t('artist.reviewsCount', { count: 0 })}
            </span>
          </>
        }
      />

      <div className="px-4 pt-8 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-8">
            <ProfileSection title={t('artist.portfolio')}>
              {loadingVideos ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {[1, 2].map((item) => (
                    <Card key={item} className="overflow-hidden border-border/50">
                      <Skeleton className="aspect-video w-full" />
                      <CardContent className="space-y-2 p-4">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : videos.length === 0 ? (
                <ProfileEmptyState icon={Video} message={t('artist.noVideos')} />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {videos.map((video) => (
                    <Card key={video.id} className="overflow-hidden border-border/50 shadow-xs">
                      <div className="relative aspect-video bg-muted">
                        <video
                          src={video.video_url}
                          controls
                          className="h-full w-full object-cover"
                          poster={
                            video.thumbnail_url ? resolveMediaUrl(video.thumbnail_url) : undefined
                          }
                        />
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold">{video.title || t('artist.noTitle')}</h3>
                        <p className="text-xs text-muted-foreground">
                          {new Date(video.created_at).toLocaleDateString(tCommon('locale'))}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ProfileSection>

            <ProfileSection title={t('artist.about')} framed>
              {detailBio.trim() ? (
                <p className="whitespace-pre-line leading-7 text-muted-foreground">
                  {detailBio.trim()}
                </p>
              ) : (
                <ProfileEmptyState message={t('artist.noAbout')} />
              )}
            </ProfileSection>

            <ProfileSection title={t('artist.experience')}>
              {loadingExperiences ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((item) => (
                    <Card key={item} className="border-border/50">
                      <CardContent className="space-y-3 p-5">
                        <Skeleton className="h-6 w-1/2" />
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-16 w-full" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : sortedExperiences.length === 0 ? (
                <ProfileEmptyState icon={BriefcaseBusiness} message={t('artist.noExperience')} />
              ) : (
                <div className="space-y-3">
                  {sortedExperiences.map((experience, index) => (
                    <Card
                      key={experience.id || `experience-${index}`}
                      className="border-border/50 shadow-xs"
                    >
                      <CardContent className="p-5">
                        <div className="space-y-2">
                          <h3 className="font-semibold text-lg">
                            {experience.title || t('artist.noTitle')}
                          </h3>
                          {(experience.start_date || experience.end_date) && (
                            <p className="text-sm text-muted-foreground">
                              {experience.start_date
                                ? new Date(experience.start_date).toLocaleDateString(
                                    tCommon('locale'),
                                    {
                                      month: 'short',
                                      year: 'numeric',
                                    },
                                  )
                                : t('artist.startDateNotSet')}{' '}
                              -{' '}
                              {experience.end_date
                                ? new Date(experience.end_date).toLocaleDateString(
                                    tCommon('locale'),
                                    {
                                      month: 'short',
                                      year: 'numeric',
                                    },
                                  )
                                : t('artist.present')}
                            </p>
                          )}
                          {experience.description ? (
                            <p className="whitespace-pre-line text-muted-foreground">
                              {experience.description}
                            </p>
                          ) : null}
                          {experience.genres?.length ? (
                            <div className="flex flex-wrap gap-1">
                              {experience.genres.map((genre) => (
                                <Badge
                                  key={genre.id || genre.name}
                                  variant="secondary"
                                  className="h-5 px-1 text-[10px]"
                                >
                                  {genre.name}
                                </Badge>
                              ))}
                            </div>
                          ) : null}
                          {experience.portfolio_url ? (
                            <a
                              href={formatExternalUrl(experience.portfolio_url)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex max-w-full text-sm text-primary hover:underline"
                            >
                              <span className="truncate">{experience.portfolio_url}</span>
                            </a>
                          ) : null}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ProfileSection>
          </div>

          <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
            <ProfileSection title={t('artist.socialLinks')} framed>
              <div className="space-y-3">
                {instagram ? (
                  <a
                    href={formatExternalUrl(instagram)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-w-0 items-center gap-2 text-muted-foreground hover:text-primary"
                  >
                    <Instagram className="h-5 w-5 shrink-0" />
                    <span className="truncate">Instagram</span>
                  </a>
                ) : null}
                {facebook ? (
                  <a
                    href={formatExternalUrl(facebook)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-w-0 items-center gap-2 text-muted-foreground hover:text-primary"
                  >
                    <Facebook className="h-5 w-5 shrink-0" />
                    <span className="truncate">Facebook</span>
                  </a>
                ) : null}
                {youtube ? (
                  <a
                    href={formatExternalUrl(youtube)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-w-0 items-center gap-2 text-muted-foreground hover:text-primary"
                  >
                    <Youtube className="h-5 w-5 shrink-0" />
                    <span className="truncate">YouTube</span>
                  </a>
                ) : null}
                {!youtube && !instagram && !facebook ? (
                  <ProfileEmptyState message={t('artist.noSocials')} />
                ) : null}
              </div>
            </ProfileSection>

            <ProfileGallery
              title={t('artist.photos')}
              emptyMessage={t('artist.noPhotos')}
              gallery={gallery}
              loading={loadingGallery}
              viewAllLabel={t('artist.viewAllPhotos', { count: gallery.length })}
              moreLabel={t('artist.morePhotos', { count: Math.max(gallery.length - 6, 0) })}
              modalTitle={t('artist.allPhotos', { count: gallery.length })}
              modalDescription={t('artist.browsePhotos')}
            />
          </aside>
        </div>
      </div>
    </main>
  )
}

export default ArtistProfileView

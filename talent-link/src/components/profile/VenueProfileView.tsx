'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Building2,
  Clock,
  Globe,
  Images,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Users,
  WalletCards,
} from 'lucide-react'

import { ProfileEmptyState } from '@/components/profile/ProfileEmptyState'
import { ProfileGallery } from '@/components/profile/ProfileGallery'
import { ProfileHero } from '@/components/profile/ProfileHero'
import { ProfileSection } from '@/components/profile/ProfileSection'
import { VenueOpenJobs } from '@/components/profile/VenueOpenJobs'
import type { Media } from '@/types/media'
import type { User } from '@/types/user'

interface VenueProfileViewProps {
  profile: User
  avatarUrl?: string | null
  coverUrl?: string | null
  gallery?: Media[]
  isOwner: boolean
  onEdit?: () => void
  loadingProfile?: boolean
  loadingGallery?: boolean
}

function formatWebsiteUrl(url: string): string {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  return `https://${url}`
}

export function VenueProfileView({
  profile,
  avatarUrl,
  coverUrl,
  gallery = [],
  isOwner,
  onEdit,
  loadingGallery = false,
}: VenueProfileViewProps) {
  const t = useTranslations('Profile')
  const tOptions = useTranslations('options')

  const venueName = profile.display_name || profile.username
  const location = [profile.city, profile.country].filter(Boolean).join(', ')
  const phone = profile.phone_number || ''
  const email = profile.email || ''
  const website = profile.website_url || ''
  const description = profile.brief_bio || profile.detail_bio || t('venue.noDescription')
  const capacity = profile.capacity || ''
  const amenities = profile.convenient_facilities || []
  const openingHours = profile.open_hour || ''
  const rentalPrice = profile.rent_price || ''

  const businessTypeValues = Array.isArray(profile.business_types)
    ? profile.business_types
    : profile.business_types
      ? [profile.business_types]
      : []
  const businessTypeLabels = businessTypeValues
    .map((value) => tOptions(`businessTypes.${value}`))
    .filter(Boolean)

  const heroAction = isOwner ? (
    <Button onClick={onEdit} size="lg" className="w-full md:w-auto">
      {t('venue.updateInfo')}
    </Button>
  ) : (
    <Button size="lg" asChild className="w-full md:w-auto">
      <Link href={`/messages?userId=${profile.id}`} className="flex items-center gap-2">
        <MessageCircle className="h-5 w-5" />
        {t('venue.messageVenue')}
      </Link>
    </Button>
  )

  const contactItems = [
    location
      ? {
          href: undefined,
          icon: MapPin,
          label: t('venue.location'),
          value: location,
        }
      : null,
    phone
      ? {
          href: `tel:${phone}`,
          icon: Phone,
          label: t('venue.phoneNumber'),
          value: phone,
        }
      : null,
    email
      ? {
          href: `mailto:${email}`,
          icon: Mail,
          label: t('venue.email'),
          value: email,
        }
      : null,
    website
      ? {
          href: formatWebsiteUrl(website),
          icon: Globe,
          label: t('venue.website'),
          value: website,
        }
      : null,
    openingHours
      ? {
          href: undefined,
          icon: Clock,
          label: t('venue.openingHours'),
          value: openingHours,
        }
      : null,
    rentalPrice
      ? {
          href: undefined,
          icon: WalletCards,
          label: t('venue.rentalPrice'),
          value: rentalPrice,
        }
      : null,
  ].filter(Boolean) as Array<{
    href?: string
    icon: typeof MapPin
    label: string
    value: string
  }>

  return (
    <main className="flex-1 bg-background pb-12">
      <ProfileHero
        avatarAlt={venueName}
        avatarFallback="/images/artist/default-avatar.jpeg"
        avatarUrl={avatarUrl}
        chips={businessTypeLabels}
        coverUrl={coverUrl}
        description={description}
        roleIcon={Building2}
        roleLabel={tOptions('roles.venue')}
        title={venueName}
        updatedAt={profile.updated_at}
        action={heroAction}
        stats={[
          { label: t('stats.capacity'), value: capacity || '—' },
          { label: t('stats.amenities'), value: amenities.length },
          { label: t('stats.photos'), value: gallery.length },
        ]}
        meta={
          <>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" />
              {location || t('venue.locationUnknown')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              {capacity ? t('venue.capacity', { count: capacity }) : t('venue.capacityUnknown')}
            </span>
          </>
        }
      />

      <div className="px-4 pt-8 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-8">
            <ProfileSection title={t('venue.overview')} framed>
              {profile.detail_bio?.trim() ? (
                <p className="whitespace-pre-line leading-7 text-muted-foreground">
                  {profile.detail_bio.trim()}
                </p>
              ) : (
                <p className="leading-7 text-muted-foreground">{description}</p>
              )}
            </ProfileSection>

            <VenueOpenJobs venueId={profile.id} />

            <ProfileGallery
              title={t('venue.photos')}
              emptyMessage={t('venue.noPhotos')}
              gallery={gallery}
              loading={loadingGallery}
              viewAllLabel={t('venue.viewAllPhotos', { count: gallery.length })}
              moreLabel={t('venue.morePhotos', { count: Math.max(gallery.length - 6, 0) })}
              modalTitle={t('venue.allPhotos', { count: gallery.length })}
              modalDescription={t('venue.browsePhotos')}
            />
          </div>

          <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
            <ProfileSection title={t('venue.contactDetails')} framed>
              {contactItems.length > 0 ? (
                <div className="space-y-4">
                  {contactItems.map((item) => {
                    const Icon = item.icon
                    const value = (
                      <span className="min-w-0 break-words text-sm text-foreground">
                        {item.value}
                      </span>
                    )
                    return (
                      <div key={`${item.label}-${item.value}`} className="flex gap-3">
                        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <div className="min-w-0">
                          <p className="text-xs font-medium uppercase tracking-normal text-muted-foreground">
                            {item.label}
                          </p>
                          {item.href ? (
                            <a
                              href={item.href}
                              target={item.href.startsWith('http') ? '_blank' : undefined}
                              rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                              className="hover:text-primary hover:underline"
                            >
                              {value}
                            </a>
                          ) : (
                            value
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <ProfileEmptyState message={t('venue.noContactDetails')} />
              )}
            </ProfileSection>

            <ProfileSection title={t('venue.amenities')} framed>
              {amenities.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {amenities.map((amenity) => (
                    <Badge key={amenity} variant="secondary">
                      {amenity}
                    </Badge>
                  ))}
                </div>
              ) : (
                <ProfileEmptyState icon={Images} message={t('venue.amenitiesNotUpdated')} />
              )}
            </ProfileSection>
          </aside>
        </div>
      </div>
    </main>
  )
}

export default VenueProfileView

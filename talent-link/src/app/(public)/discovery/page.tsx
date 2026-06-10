import { getTranslations } from 'next-intl/server'
import DiscoveryPageClient from './DiscoveryPageClient'
import { searchService } from '@/services/searchService'
import { Metadata } from 'next'
import {
  buildDiscoverySearchRequest,
  groupDiscoveryUsers,
  type DiscoveryItem,
} from '@/lib/discovery'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'

export const metadata: Metadata = {
  title: 'Discover Music Talent',
  description:
    'Connect with top creative talent and venues. Explore profiles of producers, singers, and venues on Soundspal.',
  alternates: {
    canonical: `${APP_URL}/discovery`,
  },
  openGraph: {
    url: `${APP_URL}/discovery`,
  },
}

export default async function DiscoveryPage() {
  const tCommon = await getTranslations('Common')

  let initialArtists: DiscoveryItem[] = []
  let initialVenues: DiscoveryItem[] = []

  try {
    const result = await searchService.searchUsers(buildDiscoverySearchRequest())
    const grouped = groupDiscoveryUsers(result.userProfiles, tCommon('unknown'))
    initialArtists = grouped.artists
    initialVenues = grouped.venues
  } catch (error) {
    console.error('Failed to fetch initial discovery data:', error)
  }

  return <DiscoveryPageClient initialArtists={initialArtists} initialVenues={initialVenues} />
}

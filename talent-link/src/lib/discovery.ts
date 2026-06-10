import { resolveMediaUrl } from '@/lib/utils'
import type { UserSearchDto, UserSearchRequestDto } from '@/types/search'

export interface DiscoveryItem {
  id: string
  name: string
  username: string
  image: string
  genres: string[]
  location: string
  description: string
  role: string
}

export interface DiscoveryGroups {
  artists: DiscoveryItem[]
  venues: DiscoveryItem[]
}

interface DiscoverySearchFilters {
  query?: string
  genre?: string
  location?: string
  pageSize?: number
}

const DEFAULT_AVATAR = '/images/artist/default-avatar.jpeg'
type DiscoveryGenreInput = Array<{ name?: string } | string> | undefined

export function normalizeDiscoveryGenres(genres: DiscoveryGenreInput): string[] {
  return (genres ?? [])
    .map((genre) => (typeof genre === 'string' ? genre : genre.name || ''))
    .filter(Boolean)
}

export function mapUserToDiscoveryItem(user: UserSearchDto, unknownLabel: string): DiscoveryItem {
  return {
    id: user.id,
    name: user.displayName || user.username || unknownLabel,
    username: user.username,
    image: user.avatarUrl ? resolveMediaUrl(user.avatarUrl) : DEFAULT_AVATAR,
    genres: normalizeDiscoveryGenres(user.genres),
    location: user.location || unknownLabel,
    description: user.briefBio || '',
    role: user.role,
  }
}

export function groupDiscoveryUsers(users: UserSearchDto[], unknownLabel: string): DiscoveryGroups {
  const items = users.map((user) => mapUserToDiscoveryItem(user, unknownLabel))

  return {
    artists: items.filter((item) => item.role !== 'venue'),
    venues: items.filter((item) => item.role === 'venue'),
  }
}

export function buildDiscoverySearchRequest({
  query,
  genre,
  location,
  pageSize = 100,
}: DiscoverySearchFilters = {}): UserSearchRequestDto {
  return {
    page: 1,
    pageSize,
    ...(query?.trim() ? { query: query.trim() } : {}),
    ...(genre && genre !== 'all' ? { genres: [genre] } : {}),
    ...(location && location !== 'all' ? { location } : {}),
  }
}

export function getDiscoveryLocations(users: UserSearchDto[], unknownLabel: string): string[] {
  const locations = new Set<string>()

  users.forEach((user) => {
    if (user.location && user.location !== unknownLabel) {
      locations.add(user.location)
    }
  })

  return Array.from(locations).sort()
}

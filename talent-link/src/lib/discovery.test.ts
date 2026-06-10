import { describe, expect, it } from 'vitest'

import {
  buildDiscoverySearchRequest,
  getDiscoveryLocations,
  groupDiscoveryUsers,
  mapUserToDiscoveryItem,
} from './discovery'
import type { UserSearchDto } from '@/types/search'

const users: UserSearchDto[] = [
  {
    id: 'artist-1',
    email: 'artist@example.com',
    username: 'artist_one',
    role: 'producer',
    avatarUrl: '/avatar.jpg',
    isValidated: true,
    displayName: 'Artist One',
    location: 'Ho Chi Minh City',
    genres: [{ id: 'genre-1', name: 'Pop' }],
    briefBio: 'Producer and arranger',
  },
  {
    id: 'venue-1',
    email: 'venue@example.com',
    username: 'venue_one',
    role: 'venue',
    avatarUrl: '',
    isValidated: true,
    displayName: '',
    location: 'Hanoi',
    genres: [],
  },
]

describe('discovery helpers', () => {
  it('maps users into discovery cards with fallbacks', () => {
    expect(mapUserToDiscoveryItem(users[1], 'Unknown')).toEqual({
      id: 'venue-1',
      name: 'venue_one',
      username: 'venue_one',
      image: '/images/artist/default-avatar.jpeg',
      genres: [],
      location: 'Hanoi',
      description: '',
      role: 'venue',
    })
  })

  it('groups artist and venue discovery users', () => {
    const result = groupDiscoveryUsers(users, 'Unknown')

    expect(result.artists).toHaveLength(1)
    expect(result.venues).toHaveLength(1)
    expect(result.artists[0].genres).toEqual(['Pop'])
  })

  it('builds compact search requests from active filters only', () => {
    expect(
      buildDiscoverySearchRequest({
        query: ' singer ',
        genre: 'Pop',
        location: 'Hanoi',
        pageSize: 24,
      }),
    ).toEqual({
      page: 1,
      pageSize: 24,
      query: 'singer',
      genres: ['Pop'],
      location: 'Hanoi',
    })

    expect(buildDiscoverySearchRequest({ genre: 'all', location: 'all' })).toEqual({
      page: 1,
      pageSize: 100,
    })
  })

  it('extracts sorted locations without unknown labels', () => {
    expect(getDiscoveryLocations(users, 'Unknown')).toEqual(['Hanoi', 'Ho Chi Minh City'])
  })
})

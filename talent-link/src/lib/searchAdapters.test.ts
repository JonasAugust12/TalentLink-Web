import { describe, expect, it } from 'vitest'

import { normalizeJobSearchResponse, normalizeUserSearchResponse } from './searchAdapters'

describe('searchAdapters', () => {
  it('normalizes wrapped job search responses', () => {
    const result = normalizeJobSearchResponse(
      {
        data: {
          posts: [
            {
              id: 'job-1',
              title: 'Need a session guitarist',
              creatorId: 'creator-1',
              creatorUsername: 'producer',
              creatorDisplayName: 'Producer',
              creatorAvatarUrl: '',
              creatorRole: 'producer',
              postType: 'job_offer',
              description: 'Remote recording session',
              status: 'published',
              visibility: 'public',
              createdAt: '2026-06-01T00:00:00Z',
              updatedAt: '2026-06-02T00:00:00Z',
              isActive: true,
            },
          ],
          pagination: {
            current_page: 2,
            page_size: 12,
            total_pages: 4,
            total_items: 42,
          },
        },
      },
      { searchTime: 'fixed-time' },
    )

    expect(result).toMatchObject({
      totalCount: 42,
      page: 2,
      pageSize: 12,
      totalPages: 4,
      searchTime: 'fixed-time',
    })
    expect(result.jobPosts).toHaveLength(1)
    expect(result.jobPosts[0].title).toBe('Need a session guitarist')
  })

  it('normalizes paginated rich user search responses', () => {
    const result = normalizeUserSearchResponse(
      {
        data: {
          users: [
            {
              id: 'user-1',
              email: 'artist@example.com',
              username: 'artist',
              role: 'singer',
              avatar_url: 'avatar.jpg',
              is_verified: true,
              display_name: 'Artist Name',
              city: 'Ho Chi Minh City',
              genres: [{ id: 'genre-1', name: 'Pop' }],
              phone_number: '123',
              brief_bio: 'Session vocalist',
              business_types: ['Studio'],
              convenient_facilities: ['Parking'],
            },
          ],
          pagination: {
            current_page: 3,
            page_size: 10,
            total_pages: 8,
            total_items: 75,
          },
        },
      },
      { page: 1, pageSize: 20 },
      { searchTime: 'fixed-time' },
    )

    expect(result).toMatchObject({
      totalCount: 75,
      page: 3,
      pageSize: 10,
      totalPages: 8,
      searchTime: 'fixed-time',
    })
    expect(result.userProfiles[0]).toMatchObject({
      id: 'user-1',
      username: 'artist',
      avatarUrl: 'avatar.jpg',
      isValidated: true,
      displayName: 'Artist Name',
      location: 'Ho Chi Minh City',
      phoneNumber: '123',
      briefBio: 'Session vocalist',
      businessTypes: ['Studio'],
      convenientFacilities: ['Parking'],
    })
  })

  it('keeps legacy user array responses paginated on the client', () => {
    const result = normalizeUserSearchResponse(
      [
        { id: 'user-1', username: 'first', role: 'producer', displayName: 'First' },
        { id: 'user-2', username: 'second', role: 'producer', displayName: 'Second' },
        { id: 'user-3', username: 'third', role: 'producer', displayName: 'Third' },
      ],
      { page: 2, pageSize: 1 },
      { searchTime: 'fixed-time' },
    )

    expect(result.totalCount).toBe(3)
    expect(result.totalPages).toBe(3)
    expect(result.userProfiles).toHaveLength(1)
    expect(result.userProfiles[0].username).toBe('second')
  })
})

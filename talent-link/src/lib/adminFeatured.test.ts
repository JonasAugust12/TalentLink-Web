import { describe, expect, it } from 'vitest'

import {
  getFeaturedJobs,
  getFeaturedPageOffset,
  getFeaturedPagination,
  getFeaturedUsers,
  getVisibleFeaturedPages,
  mapSearchResultToFeaturedJob,
  mapSearchResultToFeaturedUser,
  runBulkFeature,
} from './adminFeatured'

describe('admin featured helpers', () => {
  it('derives pagination state and visible page numbers', () => {
    expect(getFeaturedPagination(101, 20, 40)).toEqual({
      currentPage: 3,
      totalPages: 6,
    })
    expect(getFeaturedPageOffset(4, 20)).toBe(60)
    expect(getVisibleFeaturedPages(1, 10)).toEqual([1, 2, 3, 4, 5])
    expect(getVisibleFeaturedPages(5, 10)).toEqual([3, 4, 5, 6, 7])
    expect(getVisibleFeaturedPages(10, 10)).toEqual([6, 7, 8, 9, 10])
  })

  it('normalizes featured users from nested and array response shapes', () => {
    expect(
      getFeaturedUsers({
        data: {
          users: [{ id: 'user-1' }] as never,
          total: 1,
        },
      }),
    ).toEqual({ total: 1, users: [{ id: 'user-1', is_featured: true }] })

    expect(
      getFeaturedUsers({
        data: {
          users: { users: [{ id: 'user-2' }] as never },
          total: 2,
        },
      }),
    ).toEqual({ total: 2, users: [{ id: 'user-2', is_featured: true }] })
  })

  it('normalizes featured jobs safely', () => {
    expect(
      getFeaturedJobs({
        data: {
          jobs: [{ id: 'job-1' }] as never,
          total: 1,
        },
      }),
    ).toEqual({ jobs: [{ id: 'job-1', is_featured: true }], total: 1 })

    expect(
      getFeaturedJobs({
        data: {
          posts: [{ id: 'job-2' }] as never,
          total: 2,
        },
      }),
    ).toEqual({ jobs: [{ id: 'job-2', is_featured: true }], total: 2 })
  })

  it('maps search results into featured card-compatible shapes', () => {
    expect(
      mapSearchResultToFeaturedUser({
        id: 'user-1',
        email: 'artist@example.com',
        username: 'artist',
        displayName: 'Artist',
        role: 'producer',
        avatarUrl: '/avatar.jpg',
        isValidated: true,
        briefBio: 'Producer',
        location: 'Ho Chi Minh City',
        genres: [{ id: 'genre-1', name: 'Pop' }],
      }),
    ).toMatchObject({
      id: 'user-1',
      display_name: 'Artist',
      is_featured: false,
      is_verified: true,
    })

    expect(
      mapSearchResultToFeaturedJob({
        id: 'job-1',
        title: 'Studio drummer',
        postType: 'gig',
        creatorId: 'venue-1',
        creatorRole: 'venue',
        createdAt: '2026-06-01T00:00:00Z',
        updatedAt: '2026-06-02T00:00:00Z',
      }),
    ).toMatchObject({
      id: 'job-1',
      title: 'Studio drummer',
      post_type: 'gig',
      creator_id: 'venue-1',
    })
  })

  it('summarizes bulk feature successes and failures', async () => {
    const result = await runBulkFeature(['one', 'two', 'three'], async (id) => {
      if (id === 'two') throw new Error('failed')
      return id
    })

    expect(result).toEqual({ failed: 1, succeeded: 2 })
  })
})

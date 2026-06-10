import { describe, expect, it } from 'vitest'

import { unwrapApiData } from './apiResponse'
import {
  normalizeJobSearchPost,
  normalizeJobSearchPosts,
  normalizeJobPostListResponse,
  normalizeListMediaResponse,
  normalizeMySubmissionsResponse,
  normalizeSubmissionListResponse,
} from './jobAdapters'

describe('apiResponse helpers', () => {
  it('unwraps standard API data envelopes and leaves raw payloads intact', () => {
    expect(unwrapApiData<{ id: string }>({ data: { id: 'wrapped' } })).toEqual({
      id: 'wrapped',
    })
    expect(unwrapApiData<{ id: string }>({ id: 'raw' })).toEqual({ id: 'raw' })
  })
})

describe('jobAdapters', () => {
  it('normalizes camelCase search jobs into JobPost records', () => {
    const result = normalizeJobSearchPost({
      id: 'job-1',
      title: 'Need a vocalist',
      description: 'Remote topline session',
      postType: 'job_offer',
      creatorId: 'creator-1',
      creatorRole: 'producer',
      creatorDisplayName: 'Producer One',
      creatorAvatarUrl: 'https://example.com/avatar.jpg',
      locationType: 'remote',
      budgetMin: 100,
      budgetMax: 500,
      budgetCurrency: 'USD',
      recruitmentType: 'contract',
      experienceLevel: 'intermediate',
      requiredSkills: ['Vocals'],
      applicationsCount: 3,
      viewsCount: 20,
      status: 'published',
      visibility: 'public',
      createdAt: '2026-06-01T00:00:00Z',
      updatedAt: '2026-06-02T00:00:00Z',
    })

    expect(result).toMatchObject({
      id: 'job-1',
      post_type: 'job_offer',
      creator_id: 'creator-1',
      creator_display_name: 'Producer One',
      creator_avatar: 'https://example.com/avatar.jpg',
      location_type: 'remote',
      budget_min: 100,
      budget_max: 500,
      recruitment_type: 'contract',
      experience_level: 'intermediate',
      required_skills: ['Vocals'],
      applications_count: 3,
      views_count: 20,
    })
  })

  it('normalizes snake_case search jobs into JobPost records', () => {
    const result = normalizeJobSearchPosts([
      {
        id: 'job-2',
        title: 'Live venue engineer',
        brief_description: 'Weekend show support',
        post_type: 'gig',
        creator_id: 'venue-1',
        creator_role: 'venue',
        creator_username: 'star_lounge_venue',
        location_type: 'onsite',
        budget_min: 2000000,
        budget_currency: 'VND',
        status: 'published',
        visibility: 'public',
        created_at: '2026-06-01T00:00:00Z',
        updated_at: '2026-06-02T00:00:00Z',
      },
    ])

    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({
      id: 'job-2',
      description: '',
      brief_description: 'Weekend show support',
      post_type: 'gig',
      creator_id: 'venue-1',
      creator_username: 'star_lounge_venue',
      location_type: 'onsite',
      budget_min: 2000000,
      budget_currency: 'VND',
    })
  })

  it('normalizes wrapped job post lists with pagination', () => {
    const result = normalizeJobPostListResponse({
      data: {
        posts: [
          {
            id: 'job-1',
            title: 'Need a vocalist',
            description: 'Remote topline session',
            post_type: 'job_offer',
            status: 'published',
            visibility: 'public',
            creator_id: 'user-1',
            creator_role: 'producer',
            created_at: '2026-06-01T00:00:00Z',
            updated_at: '2026-06-02T00:00:00Z',
          },
        ],
        pagination: {
          current_page: 2,
          page_size: 12,
          total_items: 30,
          total_pages: 3,
        },
      },
    })

    expect(result.posts).toHaveLength(1)
    expect(result.pagination).toEqual({
      current_page: 2,
      page_size: 12,
      total_items: 30,
      total_pages: 3,
    })
  })

  it('provides safe defaults for job post lists without pagination', () => {
    const result = normalizeJobPostListResponse({
      posts: [{ id: 'job-1' }, { id: 'job-2' }],
    })

    expect(result.posts).toHaveLength(2)
    expect(result.pagination).toEqual({
      current_page: 1,
      page_size: 2,
      total_items: 2,
      total_pages: 1,
    })
  })

  it('normalizes list media responses', () => {
    const result = normalizeListMediaResponse({
      data: {
        media: [{ media: { id: 'media-1', file_url: 'demo.mp3' } }],
      },
    })

    expect(result.media).toHaveLength(1)
    expect(result.total).toBe(1)
  })

  it('normalizes my submissions summary counters', () => {
    const result = normalizeMySubmissionsResponse({
      data: {
        submissions: [{ id: 'submission-1', demo_file: 'demo.mp3', status: 'pending_review' }],
        total: 1,
        page: 1,
        page_size: 20,
        total_pages: 1,
        pending_count: 1,
      },
    })

    expect(result.submissions).toHaveLength(1)
    expect(result.pending_count).toBe(1)
    expect(result.accepted_count).toBe(0)
    expect(result.rejected_count).toBe(0)
  })

  it('normalizes owner submission lists', () => {
    const result = normalizeSubmissionListResponse({
      data: {
        submissions: [{ id: 'submission-1', pool_id: 'job-1', creator_id: 'user-1' }],
        total: 1,
      },
    })

    expect(result.submissions).toHaveLength(1)
    expect(result.total).toBe(1)
    expect(result.page).toBe(1)
  })
})

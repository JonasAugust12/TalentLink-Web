import { describe, expect, it } from 'vitest'

import { unwrapApiData } from './apiResponse'
import {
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

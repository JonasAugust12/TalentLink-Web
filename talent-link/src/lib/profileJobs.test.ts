import { describe, expect, it } from 'vitest'

import {
  applyCreatorIdentityToJobs,
  buildCreatorJobsHref,
  createPublishedCreatorJobFilters,
  filterJobsByCreator,
} from '@/lib/jobFilters'
import { formatJobBudget, formatJobDate } from '@/lib/profileJobs'
import type { JobPost } from '@/types/job'

const createJob = (id: string, creatorId: string): JobPost => ({
  id,
  title: `Job ${id}`,
  description: 'Description',
  post_type: 'job_offer',
  status: 'published',
  visibility: 'public',
  creator_id: creatorId,
  creator_role: 'venue',
  created_at: '2026-06-01T00:00:00Z',
  updated_at: '2026-06-01T00:00:00Z',
})

describe('profile job helpers', () => {
  it('builds published creator filters for venue open jobs', () => {
    expect(createPublishedCreatorJobFilters('venue-1', 3)).toEqual({
      creator_id: 'venue-1',
      page: 1,
      page_size: 3,
      sort_by: 'created_at',
      sort_order: 'desc',
      status: 'published',
      visibility: 'public',
    })
  })

  it('builds a creator-filtered jobs page URL', () => {
    expect(buildCreatorJobsHref('venue 1')).toBe('/jobs?creator_id=venue%201')
  })

  it('filters mixed backend results to the requested creator', () => {
    expect(
      filterJobsByCreator(
        [
          createJob('job-1', 'venue-1'),
          createJob('job-2', 'venue-2'),
          createJob('job-3', 'venue-1'),
        ],
        'venue-1',
      ).map((job) => job.id),
    ).toEqual(['job-1', 'job-3'])
  })

  it('applies current creator identity to creator-filtered job cards', () => {
    const [job] = applyCreatorIdentityToJobs(
      [
        {
          ...createJob('job-1', 'venue-1'),
          creator_display_name: 'Old venue name',
          creator_username: 'old-name',
        },
      ],
      {
        avatar_url: 'https://example.com/avatar.jpg',
        display_name: 'Current Venue',
        id: 'venue-1',
        role: 'venue',
        username: 'current-venue',
      },
    )

    expect(job).toMatchObject({
      creator_avatar: 'https://example.com/avatar.jpg',
      creator_avatar_url: 'https://example.com/avatar.jpg',
      creator_display_name: 'Current Venue',
      creator_username: 'current-venue',
    })
  })

  it('formats job budgets for compact venue job cards', () => {
    expect(
      formatJobBudget(
        { budget_currency: 'VND', budget_max: 3000000, budget_min: 500000 },
        { locale: 'en-US', negotiableLabel: 'Negotiable', upToLabel: 'Up to' },
      ),
    ).toBe('₫ 500,000 - 3,000,000')

    expect(
      formatJobBudget(
        { budget_currency: 'USD', budget_min: undefined, budget_max: undefined },
        { locale: 'en-US', negotiableLabel: 'Negotiable', upToLabel: 'Up to' },
      ),
    ).toBe('Negotiable')
  })

  it('formats compact job dates and ignores invalid dates', () => {
    expect(formatJobDate('2026-06-09T00:00:00Z', 'en-US')).toBe('Jun 9')
    expect(formatJobDate('not-a-date', 'en-US')).toBe('')
  })
})

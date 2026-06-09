import { describe, expect, it } from 'vitest'

import { buildCreatorJobsHref, createPublishedCreatorJobFilters } from '@/lib/jobFilters'
import { formatJobBudget, formatJobDate } from '@/lib/profileJobs'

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

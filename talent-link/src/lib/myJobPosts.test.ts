import { describe, expect, it } from 'vitest'

import {
  canDeleteJobPost,
  filterMyJobPosts,
  formatMyJobCompensation,
  formatMyJobDate,
  getJobApplicationCount,
  getJobLifecycleActions,
  replaceJobById,
} from './myJobPosts'
import type { JobPost } from '@/types/job'

function job(overrides: Partial<JobPost> = {}): JobPost {
  return {
    id: 'job-1',
    title: 'Live singer',
    description: 'Weekly performance',
    post_type: 'job_offer',
    status: 'draft',
    visibility: 'public',
    creator_id: 'venue-1',
    creator_role: 'venue',
    created_at: '2026-06-01T00:00:00Z',
    updated_at: '2026-06-01T00:00:00Z',
    ...overrides,
  }
}

describe('my job post helpers', () => {
  it('filters listings and resolves application counters', () => {
    const jobs = [job(), job({ id: 'job-2', status: 'published', applications_count: 3 })]
    expect(filterMyJobPosts(jobs, 'published')).toHaveLength(1)
    expect(getJobApplicationCount(jobs[1])).toBe(3)
  })

  it('restricts lifecycle actions to supported API transitions', () => {
    expect(getJobLifecycleActions(job())).toEqual(['publish', 'delete'])
    expect(getJobLifecycleActions(job({ status: 'published' }))).toEqual(['close'])
    expect(getJobLifecycleActions(job({ status: 'closed' }))).toEqual(['delete'])
    expect(getJobLifecycleActions(job({ status: 'closed', total_submissions: 2 }))).toEqual([])
    expect(canDeleteJobPost(job({ applications_count: 1 }))).toBe(false)
  })

  it('formats partial compensation and invalid dates safely', () => {
    expect(formatMyJobCompensation(job({ budget_min: 500, budget_currency: 'USD' }), 'en-US')).toBe(
      '$500',
    )
    expect(formatMyJobDate('invalid')).toBe('—')
  })

  it('replaces a transitioned job without changing list order', () => {
    const jobs = [job(), job({ id: 'job-2' })]
    const updated = job({ status: 'published' })
    expect(replaceJobById(jobs, updated).map((item) => item.status)).toEqual(['published', 'draft'])
  })
})

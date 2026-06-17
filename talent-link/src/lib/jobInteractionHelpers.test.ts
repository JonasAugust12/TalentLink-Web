import { describe, expect, it, vi } from 'vitest'

import {
  formatAttachmentSize,
  getInvalidPortfolioLink,
  getJobInteractionState,
  loadAllMySubmissions,
  normalizePortfolioLinks,
} from './jobInteractionHelpers'
import type { JobPost, MySubmissionItem } from '@/types/job'

const job = (overrides: Partial<JobPost> = {}): JobPost => ({
  id: 'job-1',
  title: 'Live singer',
  description: 'Perform a weekly live set.',
  post_type: 'job_offer',
  status: 'published',
  visibility: 'public',
  creator_id: 'owner-1',
  creator_role: 'venue',
  created_at: '2026-06-01T00:00:00Z',
  updated_at: '2026-06-01T00:00:00Z',
  can_accept_submissions: true,
  ...overrides,
})

describe('jobInteractionHelpers', () => {
  it('formats attachment sizes and normalizes portfolio links', () => {
    expect(formatAttachmentSize(2.5 * 1024 * 1024)).toBe('2.50 MB')
    expect(normalizePortfolioLinks([' https://demo.test ', '', 'https://portfolio.test'])).toEqual([
      'https://demo.test',
      'https://portfolio.test',
    ])
  })

  it('validates portfolio URLs', () => {
    expect(getInvalidPortfolioLink(['https://soundcloud.com/demo'])).toBeNull()
    expect(getInvalidPortfolioLink(['soundcloud.com/demo'])).toBe('soundcloud.com/demo')
  })

  it('prevents owners from applying and makes availability posts contact-only', () => {
    expect(getJobInteractionState(job(), 'owner-1')).toMatchObject({
      canApply: false,
      canSave: false,
      primaryAction: 'manage',
      reason: 'owner',
    })
    expect(getJobInteractionState(job({ post_type: 'availability' }), 'viewer-1')).toMatchObject({
      canApply: false,
      canContact: true,
      primaryAction: 'contact',
      showApplicationCount: false,
    })
  })

  it('explains application eligibility consistently', () => {
    expect(getJobInteractionState(job({ is_deadline_passed: true }), 'viewer-1').reason).toBe(
      'deadline_passed',
    )
    expect(
      getJobInteractionState(job(), 'viewer-1', { status: 'withdrawn' } satisfies Pick<
        MySubmissionItem,
        'status'
      >),
    ).toMatchObject({ primaryAction: 'view_application', reason: 'withdrawn' })
  })

  it('loads every application page', async () => {
    const loadPage = vi.fn(async (page: number) => ({
      submissions: [{ id: `submission-${page}` } as MySubmissionItem],
      total_pages: 2,
    }))

    await expect(loadAllMySubmissions(loadPage)).resolves.toHaveLength(2)
    expect(loadPage).toHaveBeenCalledTimes(2)
  })
})

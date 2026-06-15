import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { jobService } from '@/services/jobService'
import type { JobPost, JobPostListResponse } from '@/types/job'

import { useMyJobPosts } from './useMyJobPosts'

const translate = (key: string) => key

vi.mock('next-intl', () => ({
  useTranslations: () => translate,
}))

vi.mock('sonner', () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}))

vi.mock('@/services/jobService', () => ({
  jobService: {
    closeJob: vi.fn(),
    deleteJob: vi.fn(),
    getMyJobs: vi.fn(),
    publishJob: vi.fn(),
  },
}))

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

function response(posts: JobPost[], page = 1, totalPages = 1): JobPostListResponse {
  return {
    posts,
    pagination: {
      current_page: page,
      page_size: 50,
      total_items: posts.length,
      total_pages: totalPages,
    },
  }
}

describe('useMyJobPosts', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(jobService.getMyJobs).mockResolvedValue(response([]))
  })

  it('loads every page of owned jobs', async () => {
    vi.mocked(jobService.getMyJobs)
      .mockResolvedValueOnce(response([job()], 1, 2))
      .mockResolvedValueOnce(response([job({ id: 'job-2', status: 'closed' })], 2, 2))

    const { result } = renderHook(() => useMyJobPosts())

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(jobService.getMyJobs).toHaveBeenNthCalledWith(1, 1, 50)
    expect(jobService.getMyJobs).toHaveBeenNthCalledWith(2, 2, 50)
    expect(result.current.filteredJobs.map((item) => item.id)).toEqual(['job-1', 'job-2'])
  })

  it('publishes a selected draft and updates it in place', async () => {
    const draft = job()
    const published = job({ status: 'published' })
    vi.mocked(jobService.getMyJobs).mockResolvedValue(response([draft]))
    vi.mocked(jobService.publishJob).mockResolvedValue(published)

    const { result } = renderHook(() => useMyJobPosts())
    await waitFor(() => expect(result.current.filteredJobs).toHaveLength(1))

    act(() => result.current.startAction(draft, 'publish'))
    await act(() => result.current.confirmAction())

    expect(jobService.publishJob).toHaveBeenCalledWith('job-1')
    expect(result.current.filteredJobs[0].status).toBe('published')
    expect(result.current.actionOpen).toBe(false)
  })

  it('removes a deleted draft from local state', async () => {
    const draft = job()
    vi.mocked(jobService.getMyJobs).mockResolvedValue(response([draft]))
    vi.mocked(jobService.deleteJob).mockResolvedValue()

    const { result } = renderHook(() => useMyJobPosts())
    await waitFor(() => expect(result.current.filteredJobs).toHaveLength(1))

    act(() => result.current.startAction(draft, 'delete'))
    await act(() => result.current.confirmAction())

    expect(result.current.filteredJobs).toEqual([])
  })
})

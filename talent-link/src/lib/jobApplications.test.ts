import { describe, expect, it } from 'vitest'

import {
  buildApplicationMessageHref,
  filterApplications,
  formatApplicationDate,
  getAcceptedApplicantMessageHref,
  getAcceptedPosterMessageHref,
  getApplicantIdentity,
  getApplicationInitials,
  getMyApplicationStats,
} from './jobApplications'
import type { MySubmissionItem, SubmissionResponse } from '@/types/job'

const submissions: MySubmissionItem[] = [
  {
    id: 'one',
    creator_id: 'user-1',
    pool_id: 'job-1',
    demo_file: 'demo.mp3',
    status: 'pending_review',
    can_withdraw: true,
    created_at: '2026-06-01T00:00:00Z',
    updated_at: '2026-06-01T00:00:00Z',
  } as MySubmissionItem,
  {
    id: 'two',
    creator_id: 'user-1',
    pool_id: 'job-2',
    demo_file: 'demo.mp3',
    status: 'accepted',
    can_withdraw: false,
    created_at: '2026-06-02T00:00:00Z',
    updated_at: '2026-06-02T00:00:00Z',
  } as MySubmissionItem,
]

describe('job application helpers', () => {
  it('prefers embedded applicant account data without another profile request', () => {
    const submission = {
      id: 'submission-1',
      pool_id: 'job-1',
      creator_id: 'user-1',
      demo_file: 'demo.mp3',
      status: 'pending_review',
      is_reviewed: false,
      can_withdraw: true,
      can_be_reviewed: true,
      created_at: '2026-06-01T00:00:00Z',
      updated_at: '2026-06-01T00:00:00Z',
      applicant_account: {
        id: 'user-1',
        username: 'artist',
        display_name: 'Artist Name',
        avatar_url: '/avatar.jpg',
      },
    } satisfies SubmissionResponse

    expect(getApplicantIdentity(submission)).toEqual({
      userId: 'user-1',
      avatarUrl: '/avatar.jpg',
      displayName: 'Artist Name',
      profileUsername: 'artist',
    })
  })

  it('filters applications and derives counters from the actual list', () => {
    expect(filterApplications(submissions, 'accepted')).toHaveLength(1)
    expect(getMyApplicationStats(submissions)).toEqual({
      accepted: 1,
      pending: 1,
      rejected: 0,
      total: 2,
    })
  })

  it('formats resilient dates and initials', () => {
    expect(formatApplicationDate('invalid')).toBe('—')
    expect(getApplicationInitials('Bon Paul')).toBe('BP')
  })

  it('builds accepted-state message routes without auto-sending messages', () => {
    expect(
      buildApplicationMessageHref({
        recipientId: 'user-1',
        jobId: 'job-1',
        jobTitle: 'House DJ',
      }),
    ).toBe('/messages?userId=user-1&jobId=job-1&jobTitle=House+DJ')

    expect(
      getAcceptedApplicantMessageHref(
        {
          id: 'submission-1',
          pool_id: 'job-1',
          creator_id: 'applicant-1',
          demo_file: 'demo.mp3',
          status: 'accepted',
          is_reviewed: true,
          can_withdraw: false,
          can_be_reviewed: false,
          created_at: '2026-06-01T00:00:00Z',
          updated_at: '2026-06-01T00:00:00Z',
        },
        'House DJ',
      ),
    ).toBe('/messages?userId=applicant-1&jobId=job-1&jobTitle=House+DJ')

    expect(
      getAcceptedPosterMessageHref({
        ...submissions[1],
        job: {
          id: 'job-2',
          title: 'Studio vocalist',
          creator_id: 'poster-1',
          creator_role: 'venue',
          post_type: 'job_offer',
          status: 'published',
        },
      }),
    ).toBe('/messages?userId=poster-1&jobId=job-2&jobTitle=Studio+vocalist')

    expect(
      getAcceptedApplicantMessageHref({
        id: 'submission-2',
        pool_id: 'job-2',
        creator_id: 'applicant-2',
        demo_file: 'demo.mp3',
        status: 'pending_review',
        is_reviewed: false,
        can_withdraw: true,
        can_be_reviewed: true,
        created_at: '2026-06-01T00:00:00Z',
        updated_at: '2026-06-01T00:00:00Z',
      }),
    ).toBeNull()
  })
})

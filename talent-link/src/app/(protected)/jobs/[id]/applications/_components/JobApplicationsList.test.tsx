import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { SubmissionResponse } from '@/types/job'
import { JobApplicationsList } from './JobApplicationsList'

vi.mock('next-intl', () => ({
  useLocale: () => 'en-US',
  useTranslations: () => {
    const translate = (key: string, values?: Record<string, string | number>) => {
      const labels: Record<string, string> = {
        'actions.accept': 'Accept',
        'actions.messageApplicant': 'Message applicant',
        'actions.reject': 'Reject',
        'actions.view': 'View',
        accepted: 'Accepted',
        appliedOn: `Applied ${values?.date ?? ''}`,
        count: `${values?.count ?? 0} applications`,
        'tabs.accepted': 'Accepted',
        'tabs.all': 'All',
        'tabs.pending_review': 'Pending',
        'tabs.rejected': 'Rejected',
      }
      return labels[key] ?? key
    }
    translate.has = (key: string) => key === 'accepted'
    return translate
  },
}))

const submission = (overrides: Partial<SubmissionResponse> = {}): SubmissionResponse => ({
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
  applicant_account: {
    id: 'applicant-1',
    username: 'artist',
    display_name: 'Artist Name',
    avatar_url: '/avatar.jpg',
  },
  ...overrides,
})

describe('JobApplicationsList', () => {
  it('shows a message CTA for accepted applicants', () => {
    render(
      <JobApplicationsList
        error={null}
        filter="all"
        loading={false}
        jobTitle="House DJ"
        submissions={[submission()]}
        onFilterChange={vi.fn()}
        onOpenDetail={vi.fn()}
        onRetry={vi.fn()}
        onReview={vi.fn()}
      />,
    )

    const link = screen.getByRole('link', { name: /message applicant/i })
    expect(link).toHaveAttribute(
      'href',
      '/messages?userId=applicant-1&jobId=job-1&jobTitle=House+DJ',
    )
  })
})

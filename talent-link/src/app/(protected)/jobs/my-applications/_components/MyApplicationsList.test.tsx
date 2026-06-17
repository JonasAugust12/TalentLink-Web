import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { MySubmissionItem } from '@/types/job'
import { MyApplicationsList } from './MyApplicationsList'

vi.mock('next-intl', () => ({
  useLocale: () => 'en-US',
  useTranslations: () => {
    const translate = (key: string, values?: Record<string, string | number>) => {
      const labels: Record<string, string> = {
        'actions.messagePoster': 'Message poster',
        'actions.viewApplication': 'View Application',
        'actions.viewJob': 'View Job',
        'actions.withdraw': 'Withdraw',
        accepted: 'Accepted',
        appliedOn: `Applied ${values?.date ?? ''}`,
        pagination: `Page ${values?.page ?? 1} of ${values?.totalPages ?? 1}`,
        'summary.count': `${values?.count ?? 0} applications`,
        'tabs.accepted': 'Accepted',
        'tabs.all': 'All',
        'tabs.pending_review': 'Pending',
        'tabs.rejected': 'Rejected',
        'tabs.under_review': 'Reviewing',
        'tabs.withdrawn': 'Withdrawn',
      }
      return labels[key] ?? key
    }
    translate.has = (key: string) => key === 'accepted'
    return translate
  },
}))

const submission = (overrides: Partial<MySubmissionItem> = {}): MySubmissionItem => ({
  id: 'submission-1',
  demo_file: 'demo.mp3',
  status: 'accepted',
  can_withdraw: false,
  created_at: '2026-06-01T00:00:00Z',
  updated_at: '2026-06-01T00:00:00Z',
  job: {
    id: 'job-1',
    title: 'House DJ',
    creator_id: 'poster-1',
    creator_role: 'venue',
    post_type: 'job_offer',
    status: 'published',
  },
  ...overrides,
})

describe('MyApplicationsList', () => {
  it('shows a message CTA for accepted applications', () => {
    render(
      <MyApplicationsList
        error={null}
        filter="all"
        loading={false}
        page={1}
        submissions={[submission()]}
        totalPages={1}
        totalResults={1}
        onFilterChange={vi.fn()}
        onOpenDetail={vi.fn()}
        onPageChange={vi.fn()}
        onRetry={vi.fn()}
        onWithdraw={vi.fn()}
      />,
    )

    const link = screen.getByRole('link', { name: /message poster/i })
    expect(link).toHaveAttribute('href', '/messages?userId=poster-1&jobId=job-1&jobTitle=House+DJ')
  })
})

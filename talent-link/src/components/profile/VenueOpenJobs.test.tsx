import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import type { JobPost } from '@/types/job'
import { VenueOpenJobsContent } from './VenueOpenJobs'

const labels = {
  empty: 'No open jobs.',
  error: 'Unable to load jobs.',
  loading: 'Loading open jobs...',
  negotiable: 'Negotiable',
  openJobs: 'Open jobs',
  upTo: 'Up to',
  viewAll: 'View all jobs',
  viewJob: 'View job',
}

const createJob = (overrides: Partial<JobPost> = {}): JobPost => ({
  id: 'job-1',
  title: 'Resident singer for weekend shows',
  description: 'Perform live sets.',
  post_type: 'job_offer',
  status: 'published',
  visibility: 'public',
  creator_id: 'venue-1',
  creator_role: 'venue',
  created_at: '2026-06-01T00:00:00Z',
  updated_at: '2026-06-01T00:00:00Z',
  location: 'Ho Chi Minh City',
  budget_currency: 'VND',
  budget_min: 1000000,
  budget_max: 2000000,
  ...overrides,
})

const renderContent = (props: Partial<Parameters<typeof VenueOpenJobsContent>[0]> = {}) =>
  render(
    <VenueOpenJobsContent
      jobs={[]}
      labels={labels}
      loading={false}
      locale="en-US"
      viewAllHref="/jobs?creator_id=venue-1"
      {...props}
    />,
  )

describe('VenueOpenJobsContent', () => {
  it('renders the loading state', () => {
    renderContent({ loading: true })

    expect(screen.getByText('Loading open jobs...')).toBeInTheDocument()
  })

  it('renders the empty state', () => {
    renderContent()

    expect(screen.getByText('No open jobs.')).toBeInTheDocument()
  })

  it('renders compact venue jobs and the view-all action', () => {
    renderContent({ jobs: [createJob()] })

    expect(screen.getByRole('heading', { name: 'Open jobs' })).toBeInTheDocument()
    expect(screen.getByText('Resident singer for weekend shows')).toBeInTheDocument()
    expect(screen.getByText('Ho Chi Minh City')).toBeInTheDocument()
    expect(screen.getByText('₫ 1,000,000 - 2,000,000')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View all jobs' })).toHaveAttribute(
      'href',
      '/jobs?creator_id=venue-1',
    )
    expect(screen.getByRole('link', { name: 'View job' })).toHaveAttribute('href', '/jobs/job-1')
  })
})

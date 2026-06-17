import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { JobPost } from '@/types/job'
import JobCard from './JobCard'

const routerPush = vi.fn()
const authState = vi.hoisted(() => ({ userId: 'viewer-1' }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: routerPush }),
}))

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string, values?: Record<string, string>) => {
    const labels: Record<string, string> = {
      applyNow: 'Apply Now',
      applicationsUnavailable: 'Applications unavailable',
      contactTalent: 'Contact talent',
      manageJob: 'Manage job',
      removeSavedJob: 'Remove saved job',
      requiredSkills: 'Required Skills',
      saveJob: 'Save job',
      servicesOffered: 'Services Offered',
      viewDetails: 'View details',
      'postTypes.availability': 'Talent Availability',
      'postTypes.job_offer': 'Job',
      'timeAgo.days': '2 days ago',
      unknown: 'Unknown',
      updatedOn: 'Updated 2 days ago',
      upTo: 'Up to',
      viewCreatorProfile: `View ${values?.name ?? 'creator'}'s profile`,
    }
    return labels[key] ?? key
  },
}))

vi.mock('@/stores/authStore', () => ({
  useAuthStore: (selector: (state: { user: { id: string } | null }) => unknown) =>
    selector({ user: authState.userId ? { id: authState.userId } : null }),
}))

const job = (overrides: Partial<JobPost> = {}): JobPost => ({
  id: 'job-1',
  title: 'Weekend singer',
  description: 'Perform acoustic sets for weekend guests.',
  post_type: 'job_offer',
  status: 'published',
  visibility: 'public',
  creator_id: 'owner-1',
  creator_role: 'venue',
  creator_display_name: 'Star Lounge',
  created_at: '2026-06-01T00:00:00Z',
  updated_at: '2026-06-01T00:00:00Z',
  location: 'Ho Chi Minh City',
  required_skills: ['Acoustic set'],
  ...overrides,
})

describe('JobCard', () => {
  beforeEach(() => {
    routerPush.mockClear()
    authState.userId = 'viewer-1'
  })

  it('shows management actions instead of save/apply for the job owner', () => {
    authState.userId = 'owner-1'

    render(<JobCard job={job()} />)

    expect(screen.getByRole('button', { name: /manage job/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /save job/i })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /manage job/i }))
    expect(routerPush).toHaveBeenCalledWith('/jobs/job-1/edit')
  })

  it('renders availability listings as contact-only cards', () => {
    render(
      <JobCard
        job={job({
          post_type: 'availability',
          required_skills: ['Session vocals'],
        })}
      />,
    )

    expect(screen.getByRole('button', { name: /contact talent/i })).toBeInTheDocument()
    expect(screen.getByText('Services Offered')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /apply now/i })).not.toBeInTheDocument()
  })
})

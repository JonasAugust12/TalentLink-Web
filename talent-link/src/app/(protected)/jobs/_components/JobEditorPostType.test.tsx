import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { createEmptyJobEditorValues } from '@/lib/jobEditor'
import { JobEditorPostType } from './JobEditorPostType'

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => {
    const labels: Record<string, string> = {
      postType: 'Post Type',
      postTypeDescription: 'Choose how people should respond.',
      'postTypes.job_offer.label': 'Job',
      'postTypes.job_offer.description': 'Structured hiring opportunity.',
      'postTypes.job_offer.noticeTitle': 'Application-based hiring',
      'postTypes.job_offer.noticeDescription': 'Visitors can apply.',
      'postTypes.gig.label': 'Gig',
      'postTypes.gig.description': 'Short-term engagement.',
      'postTypes.gig.noticeTitle': 'Applications for a defined engagement',
      'postTypes.gig.noticeDescription': 'Add the date and expectations.',
      'postTypes.availability.label': 'Talent Availability',
      'postTypes.availability.description': 'Advertise availability.',
      'postTypes.availability.noticeTitle': 'Contact-only listing',
      'postTypes.availability.noticeDescription': 'Visitors will see Contact Talent.',
    }
    return labels[key] ?? key
  },
}))

describe('JobEditorPostType', () => {
  it('explains contact-only availability and updates the selected post type', () => {
    const setValue = vi.fn()
    const controller = {
      values: { ...createEmptyJobEditorValues(), postType: 'availability' },
      setValue,
    } as unknown as Parameters<typeof JobEditorPostType>[0]['controller']

    render(<JobEditorPostType controller={controller} />)

    expect(screen.getByRole('radio', { name: /talent availability/i })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(screen.getByText('Contact-only listing')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: /^job/i }))
    expect(setValue).toHaveBeenCalledWith('postType', 'job_offer')
  })
})

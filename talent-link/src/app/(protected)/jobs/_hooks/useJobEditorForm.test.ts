import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useJobEditorForm } from './useJobEditorForm'

describe('useJobEditorForm', () => {
  it('adds each list item once and clears its draft', () => {
    const { result } = renderHook(() => useJobEditorForm())

    act(() => result.current.setBenefitDraft('Meals provided'))
    act(() => result.current.addBenefit())

    expect(result.current.values.benefits).toEqual(['Meals provided'])
    expect(result.current.benefitDraft).toBe('')
  })

  it('hydrates an existing job and supports genre toggling', () => {
    const { result } = renderHook(() => useJobEditorForm())

    act(() =>
      result.current.hydrateJob({
        id: 'job-1',
        title: 'Venue singer',
        description: 'Perform a weekly acoustic set at the venue.',
        post_type: 'job_offer',
        status: 'published',
        visibility: 'public',
        creator_id: 'venue-1',
        creator_role: 'venue',
        created_at: '2026-06-01T00:00:00Z',
        updated_at: '2026-06-01T00:00:00Z',
        genres: ['Jazz'],
      }),
    )

    expect(result.current.values.title).toBe('Venue singer')
    expect(result.current.values.genres).toEqual(['Jazz'])

    act(() => result.current.toggleGenre('Pop'))
    expect(result.current.values.genres).toEqual(['Jazz', 'Pop'])
    act(() => result.current.toggleGenre('Jazz'))
    expect(result.current.values.genres).toEqual(['Pop'])
  })

  it('tracks dirty state and supports committing a saved snapshot', () => {
    const { result } = renderHook(() => useJobEditorForm())

    expect(result.current.isDirty).toBe(false)
    act(() => result.current.setValue('title', 'Weekend gig'))
    expect(result.current.isDirty).toBe(true)
    act(() => result.current.markClean())
    expect(result.current.isDirty).toBe(false)
  })
})

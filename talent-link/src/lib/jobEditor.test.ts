import { describe, expect, it } from 'vitest'

import {
  createEmptyJobEditorValues,
  createJobEditorValues,
  formatJobDateForApi,
  formatJobDateForInput,
  getJobEditorValidationError,
  getJobEditorValidationIssues,
  parseJobEditorSubmitAction,
  toJobEditorPayload,
} from './jobEditor'

describe('job editor helpers', () => {
  it('converts backend and input dates without timezone drift', () => {
    expect(formatJobDateForInput('12-06-2026')).toBe('2026-06-12')
    expect(formatJobDateForInput('not-a-date')).toBe('')
    expect(formatJobDateForApi('2026-06-12')).toBe('12-06-2026')
  })

  it('hydrates editor values from a job response', () => {
    const values = createJobEditorValues({
      id: 'job-1',
      title: 'Live singer',
      description: 'Perform a weekly acoustic set at our venue.',
      post_type: 'gig',
      status: 'draft',
      visibility: 'public',
      creator_id: 'venue-1',
      creator_role: 'venue',
      created_at: '2026-06-01T00:00:00Z',
      updated_at: '2026-06-01T00:00:00Z',
      budget_min: 300,
      genres: ['Jazz'],
      submission_deadline: '30-06-2026',
    })

    expect(values.title).toBe('Live singer')
    expect(values.salaryMin).toBe('300')
    expect(values.deadline).toBe('2026-06-30')
    expect(values.genres).toEqual(['Jazz'])
  })

  it('validates required content, genre selection, and salary range', () => {
    const values = createEmptyJobEditorValues()
    expect(getJobEditorValidationError(values)).toBe('required')

    values.title = 'Live singer'
    values.location = 'Ho Chi Minh City'
    values.salaryMin = '500'
    values.description = 'A detailed description that is long enough.'
    expect(getJobEditorValidationError(values)).toBe('genres')

    values.genres = ['Pop']
    values.salaryMax = '400'
    expect(getJobEditorValidationError(values)).toBe('salaryRange')

    values.salaryMax = ''
    values.salaryMin = '-1'
    expect(getJobEditorValidationError(values)).toBe('salaryRange')
  })

  it('returns field targets for inline validation', () => {
    const issues = getJobEditorValidationIssues(createEmptyJobEditorValues())

    expect(issues.map((issue) => issue.fieldId)).toEqual(
      expect.arrayContaining(['job-title', 'job-description', 'job-location', 'job-salary-min']),
    )
  })

  it('builds a trimmed API payload', () => {
    const values = createEmptyJobEditorValues()
    Object.assign(values, {
      title: '  Live singer  ',
      description: '  Perform a weekly acoustic set at our venue.  ',
      location: '  District 1  ',
      salaryMin: '500',
      genres: ['Jazz'],
      deadline: '2026-06-30',
      requirements: ['Own equipment'],
    })

    expect(toJobEditorPayload(values)).toMatchObject({
      title: 'Live singer',
      description: 'Perform a weekly acoustic set at our venue.',
      location: 'District 1',
      budget_min: 500,
      submission_deadline: '30-06-2026',
      required_skills: ['Own equipment'],
      visibility: 'public',
    })
    expect(toJobEditorPayload({ ...values, postType: 'availability' })).toMatchObject({
      auto_notify: false,
      submission_deadline: undefined,
    })
  })

  it('parses explicit publishing actions safely', () => {
    expect(parseJobEditorSubmitAction('save_draft')).toBe('save_draft')
    expect(parseJobEditorSubmitAction('update_live')).toBe('update_live')
    expect(parseJobEditorSubmitAction('unexpected')).toBe('publish')
  })
})

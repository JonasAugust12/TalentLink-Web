import { describe, expect, it } from 'vitest'

import {
  formatJobDateForSchema,
  formatJobSalary,
  formatJobTimeAgo,
  type JobTranslation,
} from './jobFormatters'

const t: JobTranslation = (key, values) =>
  values?.count === undefined ? key : `${key}:${values.count}`

describe('jobFormatters', () => {
  it('normalizes backend dates for structured data', () => {
    expect(formatJobDateForSchema('30-06-2026')).toBe('2026-06-30')
    expect(formatJobDateForSchema('invalid')).toBeUndefined()
  })

  it('formats recent job timestamps', () => {
    const now = new Date('2026-06-10T12:00:00Z')

    expect(formatJobTimeAgo('2026-06-10T11:59:00Z', t, now)).toBe('timeAgo.minute:1')
    expect(formatJobTimeAgo('2026-06-10T11:30:00Z', t, now)).toBe('timeAgo.minutes:30')
    expect(formatJobTimeAgo('2026-06-10T10:00:00Z', t, now)).toBe('timeAgo.hours:2')
    expect(formatJobTimeAgo('2026-06-09T12:00:00Z', t, now)).toBe('yesterday')
    expect(formatJobTimeAgo('2026-06-06T12:00:00Z', t, now)).toBe('timeAgo.days:4')
  })

  it('formats VND salary ranges with payment period and negotiable label', () => {
    const salary = formatJobSalary(
      {
        budget_min: 1000000,
        budget_max: 3000000,
        budget_currency: 'VND',
        payment_type: 'bySession',
        is_negotiable: true,
      },
      t,
      t,
    )

    expect(salary.replace(/\u00a0/g, ' ')).toBe(
      '1.000.000 ₫ - 3.000.000 ₫ / payment.bySession (negotiable)',
    )
  })

  it('returns an empty salary when required pricing fields are missing', () => {
    expect(
      formatJobSalary(
        {
          budget_min: 1000000,
          budget_currency: 'VND',
        },
        t,
        t,
      ),
    ).toBe('')
  })
})

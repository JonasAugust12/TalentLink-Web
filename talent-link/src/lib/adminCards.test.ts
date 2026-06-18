import { describe, expect, it } from 'vitest'

import {
  formatAdminCardCount,
  formatAdminCardCurrency,
  formatAdminCardDate,
  getAdminJobBudgetLabel,
  getAdminJobCreatorName,
  getAdminUserDisplayName,
  getAdminUserInitial,
  getAdminUserLocation,
  getFeaturedActionLabel,
  getFeaturedActionVariant,
} from './adminCards'

describe('admin card helpers', () => {
  it('formats counts, dates, and currencies for compact admin cards', () => {
    expect(formatAdminCardCount(1, 'view')).toBe('1 view')
    expect(formatAdminCardCount(2, 'submission')).toBe('2 submissions')
    expect(formatAdminCardCurrency(2500000, 'VND')).toBe('2.5M VND')
    expect(formatAdminCardCurrency(500, 'USD')).toBe('500 USD')
    expect(formatAdminCardDate('2026-06-18T00:00:00Z')).toBe('Jun 18, 2026')
    expect(formatAdminCardDate('not-a-date')).toBe('not-a-date')
  })

  it('builds job labels with stable fallbacks', () => {
    expect(
      getAdminJobBudgetLabel({
        budget_currency: 'USD',
        budget_min: 100,
        budget_max: 300,
      }),
    ).toBe('100 USD - 300 USD')

    expect(
      getAdminJobBudgetLabel({
        budget_currency: 'USD',
        budget_min: 100,
      }),
    ).toBe('From 100 USD')

    expect(
      getAdminJobBudgetLabel({
        budget_currency: 'USD',
        budget_max: 300,
      }),
    ).toBe('Up to 300 USD')

    expect(getAdminJobCreatorName({ creator_display_name: '', creator_username: 'venue' })).toBe(
      'venue',
    )
    expect(getAdminJobCreatorName({ creator_display_name: '', creator_username: '' })).toBe(
      'Unknown creator',
    )
  })

  it('builds user labels with stable fallbacks', () => {
    expect(getAdminUserDisplayName({ display_name: 'Bon Paul', username: 'bonpaul' })).toBe(
      'Bon Paul',
    )
    expect(getAdminUserDisplayName({ display_name: '', username: 'bonpaul' })).toBe('bonpaul')
    expect(getAdminUserInitial({ display_name: '', username: 'bonpaul' })).toBe('B')
    expect(getAdminUserLocation({ city: 'Ho Chi Minh City', country: 'Vietnam' })).toBe(
      'Ho Chi Minh City, Vietnam',
    )
  })

  it('returns feature action labels and variants', () => {
    expect(getFeaturedActionLabel(false)).toBe('Feature')
    expect(getFeaturedActionLabel(true)).toBe('Unfeature')
    expect(getFeaturedActionLabel(true, true)).toBe('Processing...')
    expect(getFeaturedActionVariant(false)).toBe('default')
    expect(getFeaturedActionVariant(true)).toBe('outline')
  })
})

import { describe, expect, it } from 'vitest'

import {
  getUserDisplayName,
  getUserInitials,
  getUserProfileHref,
  isAdminUser,
  isHeaderRouteActive,
} from './headerNav'

describe('header nav helpers', () => {
  it('matches root and nested routes predictably', () => {
    expect(isHeaderRouteActive('/', '/')).toBe(true)
    expect(isHeaderRouteActive('/jobs/123', '/jobs')).toBe(true)
    expect(isHeaderRouteActive('/jobs-board', '/jobs')).toBe(false)
    expect(isHeaderRouteActive('/about', '/')).toBe(false)
  })

  it('derives user display data with safe fallbacks', () => {
    expect(getUserProfileHref({ username: 'bonpaul' })).toBe('/profile/bonpaul')
    expect(getUserProfileHref(null)).toBe('/settings/my-profile')
    expect(getUserDisplayName({ display_name: 'BÔN', username: 'bonpaul' })).toBe('BÔN')
    expect(getUserDisplayName({ username: 'bonpaul' })).toBe('bonpaul')
    expect(getUserInitials({ display_name: 'BÔN', username: 'bonpaul' })).toBe('B')
    expect(getUserInitials(null)).toBe('U')
  })

  it('detects admin users case-insensitively', () => {
    expect(isAdminUser({ role: 'admin' })).toBe(true)
    expect(isAdminUser({ role: 'ADMIN' })).toBe(true)
    expect(isAdminUser({ role: 'producer' })).toBe(false)
    expect(isAdminUser(null)).toBe(false)
  })
})

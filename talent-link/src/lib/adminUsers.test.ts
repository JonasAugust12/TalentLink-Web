import { describe, expect, it } from 'vitest'

import {
  formatAdminUserDate,
  getAdminActionDialogKey,
  getAdminActionSuccessKey,
  getAdminUserDisplayName,
  getAdminUserInitial,
  getAdminUserLocation,
  getAdminUserProfileHref,
  getAdminUserRoleBadgeVariant,
  getAdminUserStatusClass,
  getNormalizedAdminUserStatus,
  isUnsupportedAdminActionError,
} from './adminUsers'

describe('admin user helpers', () => {
  it('builds admin profile links from username before id', () => {
    expect(getAdminUserProfileHref({ id: 'user-1', username: 'bon paul' })).toBe(
      '/admin/users/bon%20paul',
    )
    expect(getAdminUserProfileHref({ id: 'user-1', username: '' })).toBe('/admin/users/user-1')
  })

  it('normalizes display names and statuses for admin UI', () => {
    expect(getAdminUserDisplayName({ display_name: '', username: 'artist' })).toBe('artist')
    expect(getAdminUserDisplayName({ display_name: '', username: '' })).toBe('Unknown user')
    expect(getAdminUserInitial({ display_name: '', username: 'artist' })).toBe('A')
    expect(getAdminUserLocation({ city: 'Ho Chi Minh City', country: 'Vietnam' })).toBe(
      'Ho Chi Minh City, Vietnam',
    )
    expect(getNormalizedAdminUserStatus(' BANNED ')).toBe('banned')
    expect(getNormalizedAdminUserStatus(undefined)).toBe('active')
    expect(getAdminUserRoleBadgeVariant('producer')).toBe('secondary')
    expect(getAdminUserStatusClass('banned')).toContain('text-red-600')
    expect(formatAdminUserDate('2026-06-18T00:00:00Z')).toBe('June 18, 2026')
    expect(formatAdminUserDate('not-a-date')).toBe('not-a-date')
  })

  it('maps moderation actions to translation keys and variants', () => {
    expect(getAdminActionSuccessKey('verify')).toBe('successVerified')
    expect(getAdminActionDialogKey('ban')).toEqual({
      title: 'banUser',
      description: 'banConfirm',
      variant: 'destructive',
    })
  })

  it('recognizes unsupported backend action errors', () => {
    expect(isUnsupportedAdminActionError({ response: { status: 404 } })).toBe(true)
    expect(isUnsupportedAdminActionError({ response: { status: 403 } })).toBe(false)
  })
})

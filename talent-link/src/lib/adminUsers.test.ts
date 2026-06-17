import { describe, expect, it } from 'vitest'

import {
  getAdminActionDialogKey,
  getAdminActionSuccessKey,
  getAdminUserDisplayName,
  getAdminUserProfileHref,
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
    expect(getNormalizedAdminUserStatus(' BANNED ')).toBe('banned')
    expect(getNormalizedAdminUserStatus(undefined)).toBe('active')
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

import type { AdminUser } from '@/types/admin'

export type AdminUserModerationAction = 'ban' | 'unban' | 'verify' | 'unverify'

export function getAdminUserDisplayName(user: Pick<AdminUser, 'display_name' | 'username'>) {
  return user.display_name || user.username || 'Unknown user'
}

export function getAdminUserProfileHref(user: Pick<AdminUser, 'id' | 'username'>) {
  return `/admin/users/${encodeURIComponent(user.username || user.id)}`
}

export function getNormalizedAdminUserStatus(status?: string | null) {
  return status?.trim().toLowerCase() || 'active'
}

export function isUnsupportedAdminActionError(error: unknown) {
  return (error as { response?: { status?: number } }).response?.status === 404
}

export function getAdminActionSuccessKey(action: AdminUserModerationAction) {
  switch (action) {
    case 'ban':
      return 'successBanned'
    case 'unban':
      return 'successUnbanned'
    case 'verify':
      return 'successVerified'
    case 'unverify':
      return 'successUnverified'
  }
}

export function getAdminActionDialogKey(action: AdminUserModerationAction) {
  switch (action) {
    case 'ban':
      return {
        title: 'banUser',
        description: 'banConfirm',
        variant: 'destructive' as const,
      }
    case 'unban':
      return {
        title: 'unbanUser',
        description: 'unbanConfirm',
        variant: 'default' as const,
      }
    case 'verify':
      return {
        title: 'verifyUser',
        description: 'verifyConfirm',
        variant: 'default' as const,
      }
    case 'unverify':
      return {
        title: 'unverifyUser',
        description: 'unverifyConfirm',
        variant: 'destructive' as const,
      }
  }
}

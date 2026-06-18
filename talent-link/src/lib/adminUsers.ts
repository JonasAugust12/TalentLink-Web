import type { AdminUser } from '@/types/admin'

export type AdminUserModerationAction = 'ban' | 'unban' | 'verify' | 'unverify'
type AdminUserRoleBadgeVariant = 'default' | 'secondary' | 'outline'

export function getAdminUserDisplayName(user: Pick<AdminUser, 'display_name' | 'username'>) {
  return user.display_name || user.username || 'Unknown user'
}

export function getAdminUserInitial(user: Pick<AdminUser, 'display_name' | 'username'>) {
  return getAdminUserDisplayName(user).charAt(0).toUpperCase()
}

export function getAdminUserLocation(user: Pick<AdminUser, 'city' | 'country'>) {
  return [user.city, user.country].filter(Boolean).join(', ')
}

export function getAdminUserProfileHref(user: Pick<AdminUser, 'id' | 'username'>) {
  return `/admin/users/${encodeURIComponent(user.username || user.id)}`
}

export function getNormalizedAdminUserStatus(status?: string | null) {
  return status?.trim().toLowerCase() || 'active'
}

export function getAdminUserRoleBadgeVariant(role: string): AdminUserRoleBadgeVariant {
  switch (role) {
    case 'admin':
      return 'default'
    case 'producer':
      return 'secondary'
    case 'singer':
      return 'outline'
    default:
      return 'outline'
  }
}

export function getAdminUserStatusClass(status?: string | null) {
  switch (getNormalizedAdminUserStatus(status)) {
    case 'active':
      return 'text-green-600 bg-green-500/10 border-green-500/20'
    case 'banned':
      return 'text-red-600 bg-red-500/10 border-red-500/20'
    case 'inactive':
      return 'text-yellow-600 bg-yellow-500/10 border-yellow-500/20'
    default:
      return 'text-muted-foreground bg-muted border-border'
  }
}

export function formatAdminUserDate(dateStr?: string) {
  if (!dateStr) return '—'

  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr

  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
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

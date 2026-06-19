import type { User } from '@/types/user'

export interface HeaderNavigationItem {
  href: string
  label: string
}

export function isHeaderRouteActive(pathname: string | null, href: string) {
  if (!pathname) return false
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function getUserProfileHref(user: Pick<User, 'username'> | null | undefined) {
  return user?.username ? `/profile/${user.username}` : '/settings/my-profile'
}

export function getUserDisplayName(
  user: Pick<User, 'display_name' | 'username'> | null | undefined,
) {
  return user?.display_name || user?.username || 'User'
}

export function getUserInitials(
  user: Pick<User, 'display_name' | 'username'> | null | undefined,
) {
  return getUserDisplayName(user).trim().charAt(0).toUpperCase() || 'U'
}

export function isAdminUser(user: Pick<User, 'role'> | null | undefined) {
  return user?.role?.toLowerCase() === 'admin'
}

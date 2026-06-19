import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { resolveMediaUrl } from '@/lib/utils'
import type { User } from '@/types/user'
import { getUserDisplayName, getUserInitials } from './headerNav'

interface HeaderUserAvatarProps {
  user: User | null | undefined
  className?: string
}

export default function HeaderUserAvatar({ user, className = 'h-9 w-9' }: HeaderUserAvatarProps) {
  return (
    <Avatar className={className}>
      <AvatarImage
        src={user?.avatar_url ? resolveMediaUrl(user.avatar_url) : undefined}
        alt={getUserDisplayName(user)}
      />
      <AvatarFallback className="bg-primary/10 text-primary">{getUserInitials(user)}</AvatarFallback>
    </Avatar>
  )
}

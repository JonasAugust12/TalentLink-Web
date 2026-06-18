'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Ban, CheckCircle, Eye, MapPin, ShieldCheck, ShieldOff } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  getAdminUserDisplayName,
  getAdminUserInitial,
  getAdminUserLocation,
  getAdminUserProfileHref,
  getAdminUserRoleBadgeVariant,
  getAdminUserStatusClass,
  getNormalizedAdminUserStatus,
  type AdminUserModerationAction,
} from '@/lib/adminUsers'
import { cn } from '@/lib/utils'
import type { AdminUser } from '@/types/admin'

interface AdminUserModerationCardProps {
  onRequestAction: (userId: string, userName: string, action: AdminUserModerationAction) => void
  pendingUserId?: string | null
  user: AdminUser
}

export function AdminUserModerationCard({
  onRequestAction,
  pendingUserId,
  user,
}: AdminUserModerationCardProps) {
  const t = useTranslations('Admin.usersPage')
  const displayName = getAdminUserDisplayName(user)
  const normalizedStatus = getNormalizedAdminUserStatus(user.status)
  const location = getAdminUserLocation(user)
  const isPending = pendingUserId === user.id

  return (
    <Card
      className={cn(
        'group relative border-border/50 bg-card/70 backdrop-blur-sm transition-all duration-300 flex flex-col hover:shadow-lg hover:-translate-y-1 hover:border-primary/30 min-h-[280px] h-full',
        normalizedStatus === 'banned' && 'opacity-75',
      )}
    >
      <CardContent className="p-4 flex flex-col h-full gap-3">
        <div className="flex flex-col items-center text-center gap-2 mb-2">
          <div className="relative w-16 h-16 rounded-full overflow-hidden bg-linear-to-br from-primary/20 to-primary/10 shrink-0 ring-2 ring-border/50 group-hover:ring-primary/30 transition-all">
            {user.avatar_url ? (
              <Image src={user.avatar_url} alt={displayName} fill className="object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xl font-bold text-primary">
                {getAdminUserInitial(user)}
              </div>
            )}
          </div>

          <div className="w-full">
            <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors mb-0.5">
              {displayName}
            </h3>
            <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-1.5">
          <Badge variant={getAdminUserRoleBadgeVariant(user.role)} className="capitalize text-xs">
            {user.role}
          </Badge>
          <Badge
            variant="outline"
            className={cn('capitalize', getAdminUserStatusClass(user.status))}
          >
            {normalizedStatus}
          </Badge>
          {user.is_verified && (
            <Badge
              variant="outline"
              className="text-xs text-blue-600 bg-blue-500/10 border-blue-500/20"
            >
              <CheckCircle className="w-3 h-3 mr-1" />
              {t('verified')}
            </Badge>
          )}
          {user.is_featured && (
            <Badge
              variant="outline"
              className="text-xs text-amber-600 bg-amber-500/10 border-amber-500/20"
            >
              {t('featured')}
            </Badge>
          )}
        </div>

        {user.brief_bio && (
          <p className="text-xs text-muted-foreground line-clamp-2">{user.brief_bio}</p>
        )}

        {location && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="w-3 h-3" />
            <span className="truncate">{location}</span>
          </div>
        )}

        {user.genres && user.genres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {user.genres.slice(0, 3).map((genre) => (
              <Badge key={genre.id} variant="secondary" className="text-xs px-2 py-0">
                {genre.name}
              </Badge>
            ))}
            {user.genres.length > 3 && (
              <Badge variant="secondary" className="text-xs px-2 py-0">
                +{user.genres.length - 3}
              </Badge>
            )}
          </div>
        )}

        <div className="grow" />

        <div className="flex gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="flex-1 group-hover:bg-primary/10 transition-colors"
          >
            <Link
              href={getAdminUserProfileHref(user)}
              className="flex items-center justify-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              {t('viewDetails')}
            </Link>
          </Button>

          {normalizedStatus === 'banned' ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onRequestAction(user.id, displayName, 'unban')}
              disabled={isPending}
              aria-label={t('unbanUser')}
              className="hover:bg-green-500/10 hover:text-green-600 hover:border-green-500/30 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onRequestAction(user.id, displayName, 'ban')}
              disabled={isPending || user.role === 'admin'}
              aria-label={t('banUser')}
              className="hover:bg-red-500/10 hover:text-red-600 hover:border-red-500/30 transition-colors"
            >
              <Ban className="w-3.5 h-3.5" />
            </Button>
          )}

          {user.is_verified ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onRequestAction(user.id, displayName, 'unverify')}
              disabled={isPending}
              aria-label={t('unverifyUser')}
              className="hover:bg-yellow-500/10 hover:text-yellow-600 hover:border-yellow-500/30 transition-colors"
            >
              <ShieldOff className="w-3.5 h-3.5" />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onRequestAction(user.id, displayName, 'verify')}
              disabled={isPending}
              aria-label={t('verifyUser')}
              className="hover:bg-blue-500/10 hover:text-blue-600 hover:border-blue-500/30 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

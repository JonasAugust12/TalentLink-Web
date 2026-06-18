'use client'

import Image from 'next/image'
import { Ban, Calendar, CheckCircle, MapPin, ShieldCheck, ShieldOff, Star } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  formatAdminUserDate,
  getAdminUserDisplayName,
  getAdminUserInitial,
  getAdminUserLocation,
  getAdminUserStatusClass,
  getNormalizedAdminUserStatus,
  type AdminUserModerationAction,
} from '@/lib/adminUsers'
import { cn } from '@/lib/utils'
import type { AdminUser } from '@/types/admin'

interface AdminUserProfileSummaryProps {
  onRequestAction: (userId: string, userName: string, action: AdminUserModerationAction) => void
  processing?: boolean
  user: AdminUser
}

export function AdminUserProfileSummary({
  onRequestAction,
  processing,
  user,
}: AdminUserProfileSummaryProps) {
  const t = useTranslations('Admin.userDetailPage')
  const tUsers = useTranslations('Admin.usersPage')
  const displayName = getAdminUserDisplayName(user)
  const location = getAdminUserLocation(user)
  const normalizedStatus = getNormalizedAdminUserStatus(user.status)

  return (
    <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
      <CardContent className="p-6 flex flex-col items-center text-center gap-4">
        <div className="relative w-24 h-24 rounded-full overflow-hidden bg-linear-to-br from-primary/20 to-primary/10 ring-4 ring-border/50">
          {user.avatar_url ? (
            <Image src={user.avatar_url} alt={displayName} fill className="object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-primary">
              {getAdminUserInitial(user)}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-xl font-bold">{displayName}</h2>
          <p className="text-sm text-muted-foreground">@{user.username}</p>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <Badge variant="default" className="capitalize">
            {user.role}
          </Badge>
          <Badge
            variant="outline"
            className={cn('capitalize', getAdminUserStatusClass(user.status))}
          >
            {normalizedStatus}
          </Badge>
          {user.is_verified && (
            <Badge variant="outline" className="text-blue-600 bg-blue-500/10 border-blue-500/20">
              <CheckCircle className="w-3 h-3 mr-1" />
              {t('verification')}
            </Badge>
          )}
          {user.is_featured && (
            <Badge variant="outline" className="text-amber-600 bg-amber-500/10 border-amber-500/20">
              <Star className="w-3 h-3 mr-1" />
              {t('featuredStatus')}
            </Badge>
          )}
        </div>

        {user.brief_bio ? (
          <p className="text-sm text-muted-foreground">{user.brief_bio}</p>
        ) : (
          <p className="text-sm text-muted-foreground italic">{t('noBio')}</p>
        )}

        {location && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>{location}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4" />
          <span>
            {t('joinedDate')}: {formatAdminUserDate(user.created_at)}
          </span>
        </div>

        <div className="w-full space-y-2 pt-4 border-t border-border/50">
          <h3 className="text-sm font-semibold mb-3">{t('actions')}</h3>
          {normalizedStatus === 'banned' ? (
            <Button
              variant="outline"
              size="sm"
              className="w-full hover:bg-green-500/10 hover:text-green-600 hover:border-green-500/30"
              onClick={() => onRequestAction(user.id, displayName, 'unban')}
              disabled={processing}
            >
              <ShieldCheck className="w-4 h-4 mr-2" />
              {tUsers('unbanUser')}
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="w-full hover:bg-red-500/10 hover:text-red-600 hover:border-red-500/30"
              onClick={() => onRequestAction(user.id, displayName, 'ban')}
              disabled={processing || user.role === 'admin'}
            >
              <Ban className="w-4 h-4 mr-2" />
              {tUsers('banUser')}
            </Button>
          )}

          {user.is_verified ? (
            <Button
              variant="outline"
              size="sm"
              className="w-full hover:bg-yellow-500/10 hover:text-yellow-600 hover:border-yellow-500/30"
              onClick={() => onRequestAction(user.id, displayName, 'unverify')}
              disabled={processing}
            >
              <ShieldOff className="w-4 h-4 mr-2" />
              {tUsers('unverifyUser')}
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="w-full hover:bg-blue-500/10 hover:text-blue-600 hover:border-blue-500/30"
              onClick={() => onRequestAction(user.id, displayName, 'verify')}
              disabled={processing}
            >
              <ShieldCheck className="w-4 h-4 mr-2" />
              {tUsers('verifyUser')}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

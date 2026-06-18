'use client'

import type { ReactNode } from 'react'
import { useTranslations } from 'next-intl'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { getAdminUserLocation } from '@/lib/adminUsers'
import type { AdminUser } from '@/types/admin'

interface AdminUserProfileInfoProps {
  user: AdminUser
}

export function AdminUserProfileInfo({ user }: AdminUserProfileInfoProps) {
  const t = useTranslations('Admin.userDetailPage')
  const location = getAdminUserLocation(user)

  return (
    <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4">{t('profileInfo')}</h3>
        <div className="space-y-4">
          <div>
            <AdminUserProfileLabel>{t('bio')}</AdminUserProfileLabel>
            <p className="text-sm">
              {user.brief_bio || <span className="italic text-muted-foreground">{t('noBio')}</span>}
            </p>
          </div>

          {user.detail_bio && (
            <div>
              <AdminUserProfileLabel>{t('detailBio')}</AdminUserProfileLabel>
              <p className="text-sm whitespace-pre-wrap">{user.detail_bio}</p>
            </div>
          )}

          <div>
            <AdminUserProfileLabel>{t('location')}</AdminUserProfileLabel>
            <p className="text-sm">{location || '—'}</p>
          </div>

          <div>
            <AdminUserProfileLabel className="mb-2">{t('genres')}</AdminUserProfileLabel>
            {user.genres && user.genres.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {user.genres.map((genre) => (
                  <Badge key={genre.id} variant="secondary">
                    {genre.name}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm italic text-muted-foreground">{t('noGenres')}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function AdminUserProfileLabel({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <p className={`text-xs text-muted-foreground uppercase tracking-wider mb-1 ${className ?? ''}`}>
      {children}
    </p>
  )
}

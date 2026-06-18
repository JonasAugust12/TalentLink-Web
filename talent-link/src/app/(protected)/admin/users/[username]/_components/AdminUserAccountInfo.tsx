'use client'

import type { ReactNode } from 'react'
import { CheckCircle, XCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  formatAdminUserDate,
  getAdminUserStatusClass,
  getNormalizedAdminUserStatus,
} from '@/lib/adminUsers'
import { cn } from '@/lib/utils'
import type { AdminUser } from '@/types/admin'

interface AdminUserAccountInfoProps {
  user: AdminUser
}

export function AdminUserAccountInfo({ user }: AdminUserAccountInfoProps) {
  const t = useTranslations('Admin.userDetailPage')
  const tUsers = useTranslations('Admin.usersPage')

  return (
    <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4">{t('accountInfo')}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AdminUserInfoField label={t('email')} value={user.email || '—'} />
          <AdminUserInfoField label={t('username')} value={`@${user.username}`} />
          <AdminUserInfoField label={t('displayName')} value={user.display_name || '—'} />

          <div>
            <AdminUserInfoLabel>{t('role')}</AdminUserInfoLabel>
            <Badge variant="default" className="capitalize">
              {user.role}
            </Badge>
          </div>

          <div>
            <AdminUserInfoLabel>{t('status')}</AdminUserInfoLabel>
            <Badge
              variant="outline"
              className={cn('capitalize', getAdminUserStatusClass(user.status))}
            >
              {getNormalizedAdminUserStatus(user.status)}
            </Badge>
          </div>

          <div>
            <AdminUserInfoLabel>{t('verification')}</AdminUserInfoLabel>
            <div className="flex items-center gap-1.5">
              {user.is_verified ? (
                <>
                  <CheckCircle className="w-4 h-4 text-blue-500" />
                  <span className="text-sm font-medium text-blue-600">{tUsers('verified')}</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground">
                    {tUsers('notVerified')}
                  </span>
                </>
              )}
            </div>
          </div>

          <AdminUserInfoField
            label={t('joinedDate')}
            value={formatAdminUserDate(user.created_at)}
          />
          {user.updated_at && (
            <AdminUserInfoField
              label={t('lastUpdated')}
              value={formatAdminUserDate(user.updated_at)}
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function AdminUserInfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <AdminUserInfoLabel>{label}</AdminUserInfoLabel>
      <p className="text-sm font-medium">{value}</p>
    </div>
  )
}

function AdminUserInfoLabel({ children }: { children: ReactNode }) {
  return <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{children}</p>
}

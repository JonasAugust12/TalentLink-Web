'use client'

import { useCallback, useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import {
  getAdminActionDialogKey,
  getAdminActionSuccessKey,
  isUnsupportedAdminActionError,
  type AdminUserModerationAction,
} from '@/lib/adminUsers'
import { adminService } from '@/services/adminService'

interface AdminUserActionTarget {
  action: AdminUserModerationAction
  userId: string
  userName: string
}

interface UseAdminUserActionsOptions {
  onSuccess: () => Promise<void> | void
}

export function useAdminUserActions({ onSuccess }: UseAdminUserActionsOptions) {
  const t = useTranslations('Admin.usersPage')
  const [target, setTarget] = useState<AdminUserActionTarget | null>(null)
  const [pendingUserId, setPendingUserId] = useState<string | null>(null)

  const requestAction = useCallback(
    (userId: string, userName: string, action: AdminUserModerationAction) => {
      setTarget({ action, userId, userName })
    },
    [],
  )

  const setDialogOpen = useCallback((open: boolean) => {
    if (!open) setTarget(null)
  }, [])

  const confirmAction = useCallback(async () => {
    if (!target) return
    setPendingUserId(target.userId)
    setTarget(null)

    try {
      switch (target.action) {
        case 'ban':
          await adminService.banUser(target.userId)
          break
        case 'unban':
          await adminService.unbanUser(target.userId)
          break
        case 'verify':
          await adminService.verifyUser(target.userId)
          break
        case 'unverify':
          await adminService.unverifyUser(target.userId)
          break
      }
      toast.success(t(getAdminActionSuccessKey(target.action)))
      await onSuccess()
    } catch (error) {
      toast.error(
        isUnsupportedAdminActionError(error) ? t('errorUnsupportedAction') : t('errorAction'),
      )
    } finally {
      setPendingUserId(null)
    }
  }, [onSuccess, t, target])

  const dialog = useMemo(() => {
    const action = target?.action ?? 'ban'
    const keys = getAdminActionDialogKey(action)
    return {
      description: t(keys.description, { name: target?.userName ?? '' }),
      open: Boolean(target),
      title: t(keys.title),
      variant: keys.variant,
    }
  }, [t, target])

  return {
    confirmAction,
    dialog,
    pendingUserId,
    processing: Boolean(pendingUserId),
    requestAction,
    setDialogOpen,
  }
}

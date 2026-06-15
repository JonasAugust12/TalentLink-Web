'use client'

import { useTranslations } from 'next-intl'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { JobLifecycleAction } from '@/lib/myJobPosts'

interface MyJobPostLifecycleDialogProps {
  action: JobLifecycleAction | null
  jobTitle?: string
  onConfirm: () => void
  onOpenChange: (open: boolean) => void
  open: boolean
  processing: boolean
}

export function MyJobPostLifecycleDialog({
  action,
  jobTitle,
  onConfirm,
  onOpenChange,
  open,
  processing,
}: MyJobPostLifecycleDialogProps) {
  const t = useTranslations('MyPosts.lifecycle')
  const tCommon = useTranslations('Common')
  if (!action) return null

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t(`${action}.title`)}</AlertDialogTitle>
          <AlertDialogDescription>
            {t(`${action}.description`, { title: jobTitle ?? '' })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
          <AlertDialogAction
            disabled={processing}
            className={action === 'delete' ? 'bg-destructive hover:bg-destructive/90' : ''}
            onClick={(event) => {
              event.preventDefault()
              onConfirm()
            }}
          >
            {processing ? t('processing') : t(`${action}.confirm`)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

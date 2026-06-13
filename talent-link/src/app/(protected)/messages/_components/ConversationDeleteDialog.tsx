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

interface ConversationDeleteDialogProps {
  deleting: boolean
  open: boolean
  onConfirm: () => void
  onOpenChange: (open: boolean) => void
}

export function ConversationDeleteDialog({
  deleting,
  open,
  onConfirm,
  onOpenChange,
}: ConversationDeleteDialogProps) {
  const t = useTranslations('MessagesPage')
  const commonT = useTranslations('Common')

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('deleteConversationTitle')}</AlertDialogTitle>
          <AlertDialogDescription>{t('confirmDelete')}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>{commonT('cancel')}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={deleting}
            className="bg-destructive hover:bg-destructive/90"
          >
            {deleting ? t('deleting') : t('deleteConversation')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

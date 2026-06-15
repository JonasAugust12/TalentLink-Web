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
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface ApplicationReviewDialogProps {
  action: 'accept' | 'reject' | 'skip' | null
  notes: string
  onConfirm: () => void
  onNotesChange: (notes: string) => void
  onOpenChange: (open: boolean) => void
  open: boolean
  processing: boolean
}

export function ApplicationReviewDialog({
  action,
  notes,
  onConfirm,
  onNotesChange,
  onOpenChange,
  open,
  processing,
}: ApplicationReviewDialogProps) {
  const t = useTranslations('JobApplications.review')
  const tCommon = useTranslations('Common')
  if (!action) return null

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t(`${action}.title`)}</AlertDialogTitle>
          <AlertDialogDescription>{t(`${action}.description`)}</AlertDialogDescription>
        </AlertDialogHeader>
        {(action === 'accept' || action === 'reject') && (
          <div className="space-y-2 py-2">
            <Label htmlFor="application-review-notes">{t('notes')}</Label>
            <Textarea
              id="application-review-notes"
              value={notes}
              rows={4}
              placeholder={t(`${action}.placeholder`)}
              onChange={(event) => onNotesChange(event.target.value)}
            />
          </div>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
          <AlertDialogAction
            disabled={processing}
            className={action === 'reject' ? 'bg-destructive hover:bg-destructive/90' : ''}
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

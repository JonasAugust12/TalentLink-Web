import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Save, Trash2, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

interface BeatEditorActionsProps {
  mode: 'create' | 'edit'
  beatId?: string
  canDelete?: boolean
  submitting: boolean
  deleting: boolean
  onSubmit: () => void
  onDelete?: () => void
}

export default function BeatEditorActions({
  mode,
  beatId,
  canDelete = false,
  submitting,
  deleting,
  onSubmit,
  onDelete,
}: BeatEditorActionsProps) {
  const t = useTranslations('Challenge.editor')
  return (
    <div className="flex flex-col gap-3 rounded-3xl border border-border/40 bg-card/70 p-4 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
      <Button variant="ghost" asChild className="rounded-full">
        <Link href={beatId ? `/challenge/${beatId}` : '/challenge/my-challenges'}>
          {t('cancel')}
        </Link>
      </Button>

      <div className="flex flex-col gap-3 sm:flex-row">
        {mode === 'edit' && canDelete && onDelete && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                className="gap-2 rounded-full"
                disabled={deleting || submitting}
              >
                <Trash2 className="h-4 w-4" />
                {deleting ? t('deleting') : t('deleteBeat')}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-3xl border-border/40 bg-background/95 backdrop-blur-xl">
              <AlertDialogHeader>
                <AlertDialogTitle>{t('deleteTitle')}</AlertDialogTitle>
                <AlertDialogDescription>{t('deleteDescription')}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
                <AlertDialogAction onClick={onDelete}>{t('deleteAction')}</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              className="gap-2 rounded-full px-8 shadow-lg shadow-primary/20"
              disabled={submitting || deleting}
            >
              {mode === 'create' ? <Upload className="h-4 w-4" /> : <Save className="h-4 w-4" />}
              {submitting ? t('saving') : mode === 'create' ? t('uploadPublish') : t('saveChanges')}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-3xl border-border/40 bg-background/95 backdrop-blur-xl">
            <AlertDialogHeader>
              <AlertDialogTitle>
                {mode === 'create' ? t('confirmUploadTitle') : t('confirmSaveTitle')}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {mode === 'create' ? t('confirmUploadDescription') : t('confirmSaveDescription')}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('cancel')}</AlertDialogCancel>
              <AlertDialogAction onClick={onSubmit}>
                {mode === 'create' ? t('uploadBeat') : t('saveChanges')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}

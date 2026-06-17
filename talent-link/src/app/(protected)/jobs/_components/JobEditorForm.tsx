'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, Loader2, Rocket, Save } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { JobPost } from '@/types/job'
import type { Genre } from '@/types/user'

import type { JobEditorController } from '../_hooks/useJobEditorForm'
import { JobEditorMainFields } from './JobEditorMainFields'
import { JobEditorPostType } from './JobEditorPostType'
import { JobEditorSettings } from './JobEditorSettings'

interface JobEditorFormProps {
  cancelHref: string
  controller: JobEditorController
  disabled?: boolean
  genres: Genre[]
  loadingGenres: boolean
  mode: 'create' | 'edit'
  status?: JobPost['status']
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  submitting: boolean
}

export function JobEditorForm({
  cancelHref,
  controller,
  disabled = false,
  genres,
  loadingGenres,
  mode,
  status,
  onSubmit,
  submitting,
}: JobEditorFormProps) {
  const t = useTranslations('PostJob')
  const tCommon = useTranslations('Common')
  const isEditing = mode === 'edit'
  const router = useRouter()
  const [discardOpen, setDiscardOpen] = useState(false)

  useEffect(() => {
    if (!controller.isDirty || submitting) return
    const warnBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warnBeforeUnload)
    return () => window.removeEventListener('beforeunload', warnBeforeUnload)
  }, [controller.isDirty, submitting])

  const validationMessages = Array.from(
    new Set(controller.validationIssues.map((issue) => t(`messages.validation.${issue.code}`))),
  )

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="border-b border-border/60">
        <CardTitle className="text-2xl">{t('form.title')}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {isEditing ? t('edit.formDescription') : t('form.description')}
        </p>
      </CardHeader>
      <CardContent className="pt-6">
        <form className="space-y-10" onSubmit={onSubmit} noValidate>
          <JobEditorPostType controller={controller} disabled={disabled} />

          {controller.showValidationErrors && validationMessages.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>{t('form.validationTitle')}</AlertTitle>
              <AlertDescription>
                <ul className="list-disc space-y-1 pl-4">
                  {validationMessages.map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <JobEditorMainFields controller={controller} disabled={disabled} />
            <JobEditorSettings
              controller={controller}
              disabled={disabled}
              genres={genres}
              loadingGenres={loadingGenres}
            />
          </div>

          <div className="sticky bottom-0 z-10 -mx-6 flex flex-col gap-3 border-t border-border/60 bg-card/95 px-6 py-4 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              {status === 'published' ? t('form.liveUpdateNotice') : t('form.draftNotice')}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="ghost"
                className="sm:min-w-28"
                onClick={() =>
                  controller.isDirty ? setDiscardOpen(true) : router.push(cancelHref)
                }
              >
                {tCommon('cancel')}
              </Button>
              {(!isEditing || status === 'draft') && (
                <Button
                  type="submit"
                  name="submitAction"
                  value="save_draft"
                  variant="outline"
                  className="sm:min-w-36"
                  disabled={disabled || submitting}
                >
                  {submitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  {t('form.saveDraft')}
                </Button>
              )}
              {status !== 'closed' && (
                <Button
                  type="submit"
                  name="submitAction"
                  value={status === 'published' ? 'update_live' : 'publish'}
                  className="sm:min-w-40"
                  disabled={disabled || submitting}
                >
                  {submitting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : status === 'published' ? (
                    <Save className="mr-2 h-4 w-4" />
                  ) : (
                    <Rocket className="mr-2 h-4 w-4" />
                  )}
                  {submitting
                    ? isEditing
                      ? t('edit.submitting')
                      : t('form.submitting')
                    : status === 'published'
                      ? t('form.updateLive')
                      : t('form.publishNow')}
                </Button>
              )}
            </div>
          </div>
        </form>
      </CardContent>

      <AlertDialog open={discardOpen} onOpenChange={setDiscardOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('form.discardTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('form.discardDescription')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push(cancelHref)}>
              {t('form.discardAction')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}

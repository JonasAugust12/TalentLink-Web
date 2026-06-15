'use client'

import type { FormEvent } from 'react'
import Link from 'next/link'
import { Loader2, Save, Send } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Genre } from '@/types/user'

import type { JobEditorController } from '../_hooks/useJobEditorForm'
import { JobEditorMainFields } from './JobEditorMainFields'
import { JobEditorSettings } from './JobEditorSettings'

interface JobEditorFormProps {
  cancelHref: string
  controller: JobEditorController
  disabled?: boolean
  genres: Genre[]
  loadingGenres: boolean
  mode: 'create' | 'edit'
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
  onSubmit,
  submitting,
}: JobEditorFormProps) {
  const t = useTranslations('PostJob')
  const tCommon = useTranslations('Common')
  const isEditing = mode === 'edit'

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="border-b border-border/60">
        <CardTitle className="text-2xl">{t('form.title')}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {isEditing ? t('edit.formDescription') : t('form.description')}
        </p>
      </CardHeader>
      <CardContent className="pt-6">
        <form className="space-y-10" onSubmit={onSubmit}>
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <JobEditorMainFields controller={controller} disabled={disabled} />
            <JobEditorSettings
              controller={controller}
              disabled={disabled}
              genres={genres}
              loadingGenres={loadingGenres}
              mode={mode}
            />
          </div>

          <div className="flex flex-col gap-3 border-t border-border/60 pt-6 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" className="sm:min-w-32" asChild>
              <Link href={cancelHref}>{tCommon('cancel')}</Link>
            </Button>
            <Button
              type="submit"
              className="sm:min-w-40"
              disabled={disabled || submitting || controller.validationError !== null}
            >
              {submitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : isEditing ? (
                <Save className="mr-2 h-4 w-4" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              {submitting
                ? isEditing
                  ? t('edit.submitting')
                  : t('form.submitting')
                : isEditing
                  ? t('edit.submitButton')
                  : t('form.submitButton')}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

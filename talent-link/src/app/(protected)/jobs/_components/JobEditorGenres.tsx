'use client'

import { useTranslations } from 'next-intl'

import { badgeVariants } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import type { Genre } from '@/types/user'

import type { JobEditorController } from '../_hooks/useJobEditorForm'

interface JobEditorGenresProps {
  controller: JobEditorController
  disabled?: boolean
  genres: Genre[]
  loading: boolean
}

export function JobEditorGenres({
  controller,
  disabled = false,
  genres,
  loading,
}: JobEditorGenresProps) {
  const t = useTranslations('PostJob')
  const { setValue, values } = controller

  return (
    <>
      <div id="job-genres" className="space-y-4" tabIndex={-1}>
        <Label>{t('form.genres')} *</Label>
        {loading ? (
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-8 w-20 rounded-full" />
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {genres.map((genre) => {
              const selected = values.genres.includes(genre.name)
              return (
                <button
                  key={genre.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  className={badgeVariants({
                    variant: selected ? 'default' : 'outline',
                    className: 'cursor-pointer px-3 py-1 text-sm disabled:cursor-not-allowed',
                  })}
                  onClick={() => controller.toggleGenre(genre.name)}
                >
                  {genre.name}
                </button>
              )
            })}
          </div>
        )}
        {controller.showValidationErrors && values.genres.length === 0 && (
          <p className="text-xs text-destructive">{t('messages.selectGenre')}</p>
        )}
      </div>

      {values.postType !== 'availability' && (
        <div className="flex items-start gap-2 rounded-md border border-dashed border-border/60 p-3">
          <input
            id="job-auto-notify"
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border border-border accent-primary"
            checked={values.autoNotify}
            disabled={disabled}
            onChange={(event) => setValue('autoNotify', event.target.checked)}
          />
          <div className="space-y-0.5">
            <Label htmlFor="job-auto-notify">{t('form.autoNotify')}</Label>
            <p className="text-xs text-muted-foreground">{t('form.autoNotifyDescription')}</p>
          </div>
        </div>
      )}
    </>
  )
}

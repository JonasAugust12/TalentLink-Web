'use client'

import { BriefcaseBusiness, CalendarClock, RadioTower } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import type { CreateJobPostRequest } from '@/types/job'

import type { JobEditorController } from '../_hooks/useJobEditorForm'

const POST_TYPES = [
  { icon: BriefcaseBusiness, value: 'job_offer' },
  { icon: CalendarClock, value: 'gig' },
  { icon: RadioTower, value: 'availability' },
] as const satisfies ReadonlyArray<{
  icon: typeof BriefcaseBusiness
  value: CreateJobPostRequest['post_type']
}>

export function JobEditorPostType({
  controller,
  disabled = false,
}: {
  controller: JobEditorController
  disabled?: boolean
}) {
  const t = useTranslations('PostJob.form')
  const selected = controller.values.postType

  return (
    <section className="space-y-4" aria-labelledby="post-type-heading">
      <div className="space-y-1">
        <h2 id="post-type-heading" className="text-lg font-semibold">
          {t('postType')}
        </h2>
        <p className="text-sm text-muted-foreground">{t('postTypeDescription')}</p>
      </div>

      <div className="grid gap-3 md:grid-cols-3" role="radiogroup" aria-label={t('postType')}>
        {POST_TYPES.map(({ icon: Icon, value }) => {
          const active = selected === value
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              className={cn(
                'min-h-28 rounded-md border p-4 text-left transition-colors',
                active
                  ? 'border-primary bg-primary/5 ring-1 ring-primary'
                  : 'border-border bg-background hover:border-primary/50 hover:bg-muted/40',
                'disabled:cursor-not-allowed disabled:opacity-60',
              )}
              onClick={() => controller.setValue('postType', value)}
            >
              <span className="flex items-center gap-2 font-semibold">
                <Icon className="h-5 w-5 text-primary" />
                {t(`postTypes.${value}.label`)}
              </span>
              <span className="mt-2 block text-sm leading-5 text-muted-foreground">
                {t(`postTypes.${value}.description`)}
              </span>
            </button>
          )
        })}
      </div>

      <Alert className={selected === 'availability' ? 'border-primary/40 bg-primary/5' : ''}>
        <RadioTower className="h-4 w-4" />
        <AlertTitle>{t(`postTypes.${selected}.noticeTitle`)}</AlertTitle>
        <AlertDescription>{t(`postTypes.${selected}.noticeDescription`)}</AlertDescription>
      </Alert>
    </section>
  )
}

'use client'

import { useTranslations } from 'next-intl'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

import type { JobEditorController } from '../_hooks/useJobEditorForm'
import { JobEditorListField } from './JobEditorListField'

interface JobEditorMainFieldsProps {
  controller: JobEditorController
  disabled?: boolean
}

export function JobEditorMainFields({ controller, disabled = false }: JobEditorMainFieldsProps) {
  const t = useTranslations('PostJob')
  const tCommon = useTranslations('Common')
  const { values, setValue } = controller
  const descriptionLength = values.description.trim().length

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="job-title">{t('form.jobTitle')} *</Label>
          <Input
            id="job-title"
            value={values.title}
            placeholder={t('form.placeholders.jobTitle')}
            required
            disabled={disabled}
            onChange={(event) => setValue('title', event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="job-summary">{t('form.summary')}</Label>
          <Input
            id="job-summary"
            value={values.summary}
            placeholder={t('form.placeholders.summary')}
            disabled={disabled}
            onChange={(event) => setValue('summary', event.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="job-description">{t('form.descriptionLabel')} *</Label>
        <Textarea
          id="job-description"
          value={values.description}
          placeholder={t('form.placeholders.description')}
          rows={8}
          minLength={20}
          required
          disabled={disabled}
          onChange={(event) => setValue('description', event.target.value)}
        />
        {descriptionLength > 0 && descriptionLength < 20 && (
          <p className="text-xs text-destructive">
            {t('form.descriptionMinLength', { current: descriptionLength, min: 20 })}
          </p>
        )}
        {descriptionLength >= 20 && (
          <p className="text-xs text-muted-foreground">
            {t('form.charactersCount', { count: descriptionLength })}
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="job-schedule">{t('form.schedule')}</Label>
          <Input
            id="job-schedule"
            value={values.schedule}
            placeholder={t('form.placeholders.schedule')}
            disabled={disabled}
            onChange={(event) => setValue('schedule', event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="job-deadline">{t('form.deadline')}</Label>
          <Input
            id="job-deadline"
            type="date"
            value={values.deadline}
            disabled={disabled}
            onChange={(event) => setValue('deadline', event.target.value)}
          />
        </div>
      </div>

      <JobEditorListField
        addLabel={tCommon('add')}
        disabled={disabled}
        draft={controller.requirementDraft}
        items={values.requirements}
        label={t('form.keyRequirements')}
        placeholder={t('form.placeholders.keyRequirements')}
        removeLabel={t('form.removeRequirement')}
        onAdd={controller.addRequirement}
        onDraftChange={controller.setRequirementDraft}
        onRemove={controller.removeRequirement}
      />

      <JobEditorListField
        addLabel={tCommon('add')}
        disabled={disabled}
        draft={controller.benefitDraft}
        items={values.benefits}
        label={t('form.benefits')}
        placeholder={t('form.placeholders.benefits')}
        removeLabel={t('form.removeBenefit')}
        onAdd={controller.addBenefit}
        onDraftChange={controller.setBenefitDraft}
        onRemove={controller.removeBenefit}
      />
    </div>
  )
}

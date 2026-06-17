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
  const isAvailability = values.postType === 'availability'
  const hasError = (fieldId: string) =>
    controller.showValidationErrors &&
    controller.validationIssues.some((issue) => issue.fieldId === fieldId)

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">
            {isAvailability
              ? t('form.availabilityDetailsTitle')
              : t('form.opportunityDetailsTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isAvailability
              ? t('form.availabilityDetailsDescription')
              : t('form.opportunityDetailsDescription')}
          </p>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="job-title">
              {isAvailability ? t('form.availabilityTitle') : t('form.jobTitle')} *
            </Label>
            <Input
              id="job-title"
              value={values.title}
              placeholder={t('form.placeholders.jobTitle')}
              required
              aria-invalid={hasError('job-title')}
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
          <Label htmlFor="job-description">
            {isAvailability ? t('form.availabilityDescription') : t('form.descriptionLabel')} *
          </Label>
          <Textarea
            id="job-description"
            value={values.description}
            placeholder={t('form.placeholders.description')}
            rows={8}
            minLength={20}
            required
            aria-invalid={hasError('job-description')}
            disabled={disabled}
            onChange={(event) => setValue('description', event.target.value)}
          />
          {controller.showValidationErrors && descriptionLength < 20 && (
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
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="job-schedule">{t('form.schedule')}</Label>
            <Input
              id="job-schedule"
              value={values.schedule}
              placeholder={t('form.placeholders.schedule')}
              disabled={disabled}
              onChange={(event) => setValue('schedule', event.target.value)}
            />
          </div>
          {!isAvailability && (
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
          )}
        </div>

        <JobEditorListField
          addLabel={tCommon('add')}
          disabled={disabled}
          draft={controller.requirementDraft}
          items={values.requirements}
          label={isAvailability ? t('form.servicesOffered') : t('form.keyRequirements')}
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
          label={isAvailability ? t('form.preferredCollaborations') : t('form.benefits')}
          placeholder={t('form.placeholders.benefits')}
          removeLabel={t('form.removeBenefit')}
          onAdd={controller.addBenefit}
          onDraftChange={controller.setBenefitDraft}
          onRemove={controller.removeBenefit}
        />
      </section>
    </div>
  )
}

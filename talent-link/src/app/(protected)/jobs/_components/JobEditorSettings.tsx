'use client'

import { useTranslations } from 'next-intl'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { JobEditorValues } from '@/lib/jobEditor'
import type { Genre } from '@/types/user'

import type { JobEditorController } from '../_hooks/useJobEditorForm'
import { JobEditorCompensation } from './JobEditorCompensation'
import { JobEditorGenres } from './JobEditorGenres'

const POST_TYPES = ['job_offer', 'gig', 'availability'] as const
const ROLE_TYPES = ['producer', 'singer', 'venue'] as const
const EMPLOYMENT_TYPES = ['full_time', 'part_time', 'contract', 'one_time'] as const
const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'expert', 'any'] as const

interface JobEditorSettingsProps {
  controller: JobEditorController
  disabled?: boolean
  genres: Genre[]
  loadingGenres: boolean
  mode: 'create' | 'edit'
}

export function JobEditorSettings({
  controller,
  disabled = false,
  genres,
  loadingGenres,
  mode,
}: JobEditorSettingsProps) {
  const t = useTranslations('PostJob')
  const tOptions = useTranslations('options')
  const { setValue, values } = controller
  const statusOptions =
    mode === 'edit'
      ? (['published', 'draft', 'closed'] as const)
      : (['published', 'draft'] as const)

  const select = <Field extends keyof JobEditorValues>(
    field: Field,
    value: JobEditorValues[Field],
  ) => setValue(field, value)

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="job-post-type">{t('form.postType')} *</Label>
          <Select
            value={values.postType}
            disabled={disabled}
            onValueChange={(value) => select('postType', value as JobEditorValues['postType'])}
          >
            <SelectTrigger id="job-post-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {POST_TYPES.map((value) => (
                <SelectItem key={value} value={value}>
                  {tOptions(`postTypes.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="job-role-type">{t('form.roleType')} *</Label>
          <Select
            value={values.roleType}
            disabled={disabled}
            onValueChange={(value) => select('roleType', value as JobEditorValues['roleType'])}
          >
            <SelectTrigger id="job-role-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLE_TYPES.map((value) => (
                <SelectItem key={value} value={value}>
                  {tOptions(`roles.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="job-location">{t('form.locationLabel')} *</Label>
          <Input
            id="job-location"
            value={values.location}
            placeholder={t('form.placeholders.location')}
            required
            disabled={disabled}
            onChange={(event) => setValue('location', event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="job-employment-type">{t('form.employmentType')} *</Label>
          <Select
            value={values.employmentType}
            disabled={disabled}
            onValueChange={(value) =>
              select('employmentType', value as JobEditorValues['employmentType'])
            }
          >
            <SelectTrigger id="job-employment-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EMPLOYMENT_TYPES.map((value) => (
                <SelectItem key={value} value={value}>
                  {tOptions(`employment.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="job-experience-level">{t('form.experienceLevel')} *</Label>
          <Select
            value={values.experienceLevel}
            disabled={disabled}
            onValueChange={(value) =>
              select('experienceLevel', value as JobEditorValues['experienceLevel'])
            }
          >
            <SelectTrigger id="job-experience-level">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {EXPERIENCE_LEVELS.map((value) => (
                <SelectItem key={value} value={value}>
                  {tOptions(`experience.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="job-status">{t('form.visibility')} *</Label>
          <Select
            value={values.status}
            disabled={disabled}
            onValueChange={(value) => select('status', value as JobEditorValues['status'])}
          >
            <SelectTrigger id="job-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((value) => (
                <SelectItem key={value} value={value}>
                  {value === 'closed' ? t('form.closedStatus') : tOptions(`status.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <JobEditorCompensation controller={controller} disabled={disabled} />
      <JobEditorGenres
        controller={controller}
        disabled={disabled}
        genres={genres}
        loading={loadingGenres}
      />
    </div>
  )
}

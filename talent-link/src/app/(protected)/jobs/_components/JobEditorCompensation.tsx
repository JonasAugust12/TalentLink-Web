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

import type { JobEditorController } from '../_hooks/useJobEditorForm'

const PAYMENT_TYPES = ['bySession', 'byHour', 'byProject', 'byMonth'] as const

interface JobEditorCompensationProps {
  controller: JobEditorController
  disabled?: boolean
}

export function JobEditorCompensation({
  controller,
  disabled = false,
}: JobEditorCompensationProps) {
  const t = useTranslations('PostJob')
  const tOptions = useTranslations('options')
  const { setValue, values } = controller
  const salaryInvalid =
    controller.showValidationErrors &&
    controller.validationIssues.some((issue) => issue.fieldId === 'job-salary-min')

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label>{t('form.compensation')} *</Label>
        <p className="text-sm text-muted-foreground">{t('form.compensationDescription')}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="job-salary-min">{t('form.salaryMin')} *</Label>
          <Input
            id="job-salary-min"
            type="number"
            min={0}
            value={values.salaryMin}
            required
            aria-invalid={salaryInvalid}
            disabled={disabled}
            onChange={(event) => setValue('salaryMin', event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="job-salary-max">{t('form.salaryMax')}</Label>
          <Input
            id="job-salary-max"
            type="number"
            min={0}
            value={values.salaryMax}
            disabled={disabled}
            onChange={(event) => setValue('salaryMax', event.target.value)}
          />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="job-currency">{t('form.currency')}</Label>
          <Select
            value={values.salaryCurrency}
            disabled={disabled}
            onValueChange={(value) =>
              setValue('salaryCurrency', value as JobEditorValues['salaryCurrency'])
            }
          >
            <SelectTrigger id="job-currency">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="VND">VND (₫)</SelectItem>
              <SelectItem value="USD">USD ($)</SelectItem>
              <SelectItem value="EUR">EUR (€)</SelectItem>
              <SelectItem value="JPY">JPY (¥)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="job-payment-type">{t('form.paymentType')} *</Label>
          <Select
            value={values.salaryPeriod}
            disabled={disabled}
            onValueChange={(value) =>
              setValue('salaryPeriod', value as JobEditorValues['salaryPeriod'])
            }
          >
            <SelectTrigger id="job-payment-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAYMENT_TYPES.map((value) => (
                <SelectItem key={value} value={value}>
                  {tOptions(`payment.${value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input
          id="job-negotiable"
          type="checkbox"
          className="h-4 w-4 rounded border border-border accent-primary"
          checked={values.salaryNegotiable}
          disabled={disabled}
          onChange={(event) => setValue('salaryNegotiable', event.target.checked)}
        />
        <Label htmlFor="job-negotiable" className="font-normal">
          {t('form.isNegotiable')}
        </Label>
      </div>
    </div>
  )
}

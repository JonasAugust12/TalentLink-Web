import type { JobPost } from '@/types/job'

export type JobTranslation = (key: string, values?: Record<string, number | string>) => string

type JobSalaryFields = Pick<
  JobPost,
  'budget_min' | 'budget_max' | 'budget_currency' | 'payment_type' | 'is_negotiable'
>

export function formatJobTimeAgo(
  dateString: string,
  t: JobTranslation,
  now: Date = new Date(),
): string {
  const date = new Date(dateString)
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

  if (diffInMinutes < 60) {
    return diffInMinutes === 1
      ? t('timeAgo.minute', { count: 1 })
      : t('timeAgo.minutes', { count: diffInMinutes })
  }

  const diffInHours = Math.floor(diffInMinutes / 60)
  if (diffInHours < 24) {
    return diffInHours === 1
      ? t('timeAgo.hour', { count: 1 })
      : t('timeAgo.hours', { count: diffInHours })
  }

  const diffInDays = Math.floor(diffInHours / 24)
  if (diffInDays === 0) return t('today')
  if (diffInDays === 1) return t('yesterday')
  if (diffInDays < 7) return t('timeAgo.days', { count: diffInDays })

  if (diffInDays < 30) {
    const weeks = Math.floor(diffInDays / 7)
    return weeks === 1 ? t('timeAgo.week', { count: 1 }) : t('timeAgo.weeks', { count: weeks })
  }

  const months = Math.floor(diffInDays / 30)
  return months === 1 ? t('timeAgo.month', { count: 1 }) : t('timeAgo.months', { count: months })
}

export function formatJobSalary(
  job: JobSalaryFields,
  tOptions: JobTranslation,
  t: JobTranslation,
): string {
  if (
    job.budget_min === undefined ||
    job.budget_max === undefined ||
    !job.budget_currency ||
    !job.payment_type
  ) {
    return ''
  }

  const formatter = new Intl.NumberFormat(job.budget_currency === 'VND' ? 'vi-VN' : 'en-US', {
    style: 'currency',
    currency: job.budget_currency,
    maximumFractionDigits: 0,
  })

  const periodMap: Record<NonNullable<JobPost['payment_type']>, string> = {
    bySession: tOptions('payment.bySession'),
    byHour: tOptions('payment.byHour'),
    byProject: tOptions('payment.byProject'),
    byMonth: tOptions('payment.byMonth'),
  }

  const range = `${formatter.format(job.budget_min)} - ${formatter.format(job.budget_max)}`
  const negotiable = job.is_negotiable ? ` (${t('negotiable')})` : ''

  return `${range} / ${periodMap[job.payment_type]}${negotiable}`
}

export function formatJobDateForSchema(value?: string): string | undefined {
  if (!value) return undefined
  const backendDate = value.match(/^(\d{2})-(\d{2})-(\d{4})$/)
  if (backendDate) {
    const [, day, month, year] = backendDate
    return `${year}-${month}-${day}`
  }
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

import type { JobPost } from '@/types/job'

export type MyJobStatusFilter = 'all' | 'draft' | 'published' | 'closed'
export type JobLifecycleAction = 'publish' | 'close' | 'delete'

export function filterMyJobPosts(jobs: JobPost[], filter: MyJobStatusFilter) {
  return filter === 'all' ? jobs : jobs.filter((job) => job.status === filter)
}

export function getJobApplicationCount(job: JobPost) {
  return job.total_submissions ?? job.applications_count ?? 0
}

export function canDeleteJobPost(job: JobPost) {
  return getJobApplicationCount(job) === 0
}

export function formatMyJobDate(value?: string, locale?: string) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatMyJobCompensation(job: JobPost, locale?: string) {
  if (job.budget_min === undefined) return null

  const formatter = new Intl.NumberFormat(locale, {
    style: job.budget_currency ? 'currency' : 'decimal',
    currency: job.budget_currency,
    maximumFractionDigits: 0,
  })
  const minimum = formatter.format(job.budget_min)
  const maximum = job.budget_max === undefined ? null : formatter.format(job.budget_max)
  return maximum ? `${minimum} - ${maximum}` : minimum
}

export function getJobLifecycleActions(job: JobPost): JobLifecycleAction[] {
  const deleteAction: JobLifecycleAction[] = canDeleteJobPost(job) ? ['delete'] : []
  if (job.status === 'draft') return ['publish', ...deleteAction]
  if (job.status === 'published') return ['close']
  if (job.status === 'closed') return deleteAction
  return []
}

export function replaceJobById(jobs: JobPost[], updatedJob: JobPost) {
  return jobs.map((job) => (job.id === updatedJob.id ? updatedJob : job))
}

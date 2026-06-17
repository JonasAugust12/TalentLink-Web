import type { CreateJobPostRequest, JobPost } from '@/types/job'

export interface JobEditorValues {
  autoNotify: boolean
  benefits: string[]
  deadline: string
  description: string
  employmentType: NonNullable<CreateJobPostRequest['recruitment_type']>
  experienceLevel: NonNullable<CreateJobPostRequest['experience_level']>
  genres: string[]
  location: string
  postType: CreateJobPostRequest['post_type']
  requirements: string[]
  roleType: NonNullable<CreateJobPostRequest['type']>
  salaryCurrency: NonNullable<CreateJobPostRequest['budget_currency']>
  salaryMax: string
  salaryMin: string
  salaryNegotiable: boolean
  salaryPeriod: NonNullable<CreateJobPostRequest['payment_type']>
  schedule: string
  summary: string
  title: string
}

export type JobEditorValidationError = 'description' | 'genres' | 'required' | 'salaryRange'

export interface JobEditorValidationIssue {
  code: JobEditorValidationError
  fieldId: string
}

export type JobEditorSubmitAction = 'save_draft' | 'publish' | 'update_live'

export function parseJobEditorSubmitAction(value?: string | null): JobEditorSubmitAction {
  if (value === 'save_draft' || value === 'update_live') return value
  return 'publish'
}

export function createEmptyJobEditorValues(): JobEditorValues {
  return {
    autoNotify: false,
    benefits: [],
    deadline: '',
    description: '',
    employmentType: 'full_time',
    experienceLevel: 'any',
    genres: [],
    location: '',
    postType: 'job_offer',
    requirements: [],
    roleType: 'producer',
    salaryCurrency: 'VND',
    salaryMax: '',
    salaryMin: '',
    salaryNegotiable: false,
    salaryPeriod: 'bySession',
    schedule: '',
    summary: '',
    title: '',
  }
}

export function formatJobDateForInput(dateString?: string) {
  if (!dateString) return ''

  const backendDate = dateString.match(/^(\d{2})-(\d{2})-(\d{4})$/)
  if (backendDate) {
    const [, day, month, year] = backendDate
    return `${year}-${month}-${day}`
  }

  const date = new Date(dateString)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().split('T')[0]
}

export function formatJobDateForApi(dateString: string) {
  const inputDate = dateString.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (!inputDate) return ''
  const [, year, month, day] = inputDate
  return `${day}-${month}-${year}`
}

export function createJobEditorValues(job: JobPost): JobEditorValues {
  return {
    autoNotify: job.auto_notify ?? false,
    benefits: job.benefits ?? [],
    deadline: formatJobDateForInput(job.submission_deadline),
    description: job.description ?? '',
    employmentType: job.recruitment_type ?? 'full_time',
    experienceLevel: job.experience_level ?? 'any',
    genres: job.genres ?? [],
    location: job.location ?? '',
    postType: job.post_type ?? 'job_offer',
    requirements: job.required_skills ?? [],
    roleType: job.type ?? 'producer',
    salaryCurrency: job.budget_currency ?? 'VND',
    salaryMax: job.budget_max?.toString() ?? '',
    salaryMin: job.budget_min?.toString() ?? '',
    salaryNegotiable: job.is_negotiable ?? false,
    salaryPeriod: job.payment_type ?? 'bySession',
    schedule: job.work_time ?? '',
    summary: job.brief_description ?? '',
    title: job.title ?? '',
  }
}

export function getJobEditorValidationError(
  values: JobEditorValues,
): JobEditorValidationError | null {
  return getJobEditorValidationIssues(values)[0]?.code ?? null
}

export function getJobEditorValidationIssues(values: JobEditorValues): JobEditorValidationIssue[] {
  const issues: JobEditorValidationIssue[] = []
  if (!values.title.trim()) issues.push({ code: 'required', fieldId: 'job-title' })
  if (values.description.trim().length < 20) {
    issues.push({ code: 'description', fieldId: 'job-description' })
  }
  if (!values.location.trim()) issues.push({ code: 'required', fieldId: 'job-location' })
  if (!values.salaryMin) issues.push({ code: 'required', fieldId: 'job-salary-min' })
  if (values.genres.length === 0) issues.push({ code: 'genres', fieldId: 'job-genres' })

  const minimum = Number(values.salaryMin)
  const maximum = values.salaryMax ? Number(values.salaryMax) : null
  if (
    !Number.isFinite(minimum) ||
    minimum < 0 ||
    (maximum !== null && (!Number.isFinite(maximum) || maximum < minimum))
  ) {
    issues.push({ code: 'salaryRange', fieldId: 'job-salary-min' })
  }

  return issues
}

export function toJobEditorPayload(values: JobEditorValues): CreateJobPostRequest {
  return {
    auto_notify: values.postType === 'availability' ? false : values.autoNotify,
    benefits: values.benefits.length > 0 ? values.benefits : undefined,
    brief_description: values.summary.trim() || undefined,
    budget_currency: values.salaryCurrency,
    budget_max: values.salaryMax ? Number(values.salaryMax) : undefined,
    budget_min: Number(values.salaryMin),
    description: values.description.trim(),
    experience_level: values.experienceLevel,
    genres: values.genres,
    is_negotiable: values.salaryNegotiable,
    location: values.location.trim(),
    payment_type: values.salaryPeriod,
    post_type: values.postType,
    recruitment_type: values.employmentType,
    required_skills: values.requirements.length > 0 ? values.requirements : undefined,
    submission_deadline:
      values.postType !== 'availability' && values.deadline
        ? formatJobDateForApi(values.deadline)
        : undefined,
    title: values.title.trim(),
    type: values.roleType,
    visibility: 'public',
    work_time: values.schedule.trim() || undefined,
  }
}

import { isRecord, unwrapApiData } from '@/lib/apiResponse'
import type {
  JobPost,
  JobPostListResponse,
  ListMediaResponse,
  MySubmissionItem,
  MySubmissionsResponse,
  PaginationMeta,
  SubmissionListResponse,
  SubmissionResponse,
} from '@/types/job'

const JOB_POST_TYPES = ['job_offer', 'gig', 'availability'] as const
const JOB_TYPES = ['producer', 'singer', 'venue'] as const
const JOB_STATUSES = ['draft', 'published', 'closed', 'completed', 'cancelled'] as const
const JOB_VISIBILITIES = ['public', 'private', 'invite_only'] as const
const LOCATION_TYPES = ['remote', 'onsite', 'hybrid'] as const
const BUDGET_CURRENCIES = ['USD', 'EUR', 'JPY', 'VND'] as const
const PAYMENT_TYPES = ['bySession', 'byHour', 'byProject', 'byMonth'] as const
const RECRUITMENT_TYPES = ['full_time', 'part_time', 'contract', 'one_time'] as const
const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'expert', 'any'] as const

function numberValue(value: unknown, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function stringValue(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function booleanValue(value: unknown): boolean | undefined {
  return typeof value === 'boolean' ? value : undefined
}

function stringArray(value: unknown): string[] | undefined {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : undefined
}

function optionalNumber(value: unknown): number | undefined {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

function enumValue<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback?: T,
): T | undefined {
  return typeof value === 'string' && allowed.includes(value as T) ? (value as T) : fallback
}

function normalizePagination(raw: unknown, itemCount: number): PaginationMeta {
  const data = isRecord(raw) ? raw : {}
  const rawPageSize = numberValue(data.page_size ?? data.pageSize, itemCount || 20)
  const pageSize = rawPageSize > 0 ? rawPageSize : itemCount || 20
  const totalItems = numberValue(data.total_items ?? data.total, itemCount)

  return {
    current_page: numberValue(data.current_page ?? data.page, 1),
    page_size: pageSize,
    total_items: totalItems,
    total_pages: numberValue(data.total_pages ?? data.totalPages, Math.ceil(totalItems / pageSize)),
  }
}

export function normalizeJobSearchPost(raw: unknown): JobPost {
  const job = isRecord(raw) ? raw : {}

  return {
    id: stringValue(job.id),
    title: stringValue(job.title),
    description: stringValue(job.description ?? job.briefDescription),
    brief_description: stringValue(job.brief_description ?? job.briefDescription) || undefined,
    post_type: enumValue(job.post_type ?? job.postType, JOB_POST_TYPES, 'job_offer') ?? 'job_offer',
    type: enumValue(job.type, JOB_TYPES),
    status: enumValue(job.status, JOB_STATUSES, 'published') ?? 'published',
    visibility: enumValue(job.visibility, JOB_VISIBILITIES, 'public') ?? 'public',
    creator_id: stringValue(job.creator_id ?? job.creatorId),
    creator_role: stringValue(job.creator_role ?? job.creatorRole),
    creator_display_name:
      stringValue(job.creator_display_name ?? job.creatorDisplayName) || undefined,
    creator_username: stringValue(job.creator_username ?? job.creatorUsername) || undefined,
    creator_avatar: stringValue(job.creator_avatar_url ?? job.creatorAvatarUrl) || undefined,
    location: stringValue(job.location ?? job.locationText) || undefined,
    location_type: enumValue(job.location_type ?? job.locationType, LOCATION_TYPES),
    budget_min: optionalNumber(job.budget_min ?? job.budgetMin),
    budget_max: optionalNumber(job.budget_max ?? job.budgetMax),
    budget_currency: enumValue(job.budget_currency ?? job.budgetCurrency, BUDGET_CURRENCIES),
    is_negotiable: booleanValue(job.is_negotiable ?? job.isNegotiable),
    payment_type: enumValue(job.payment_type ?? job.paymentType, PAYMENT_TYPES),
    recruitment_type: enumValue(job.recruitment_type ?? job.recruitmentType, RECRUITMENT_TYPES),
    experience_level: enumValue(job.experience_level ?? job.experienceLevel, EXPERIENCE_LEVELS),
    required_skills: stringArray(job.required_skills ?? job.requiredSkills),
    genres: stringArray(job.genres),
    benefits: stringArray(job.benefits),
    deadline: stringValue(job.deadline) || undefined,
    submission_deadline:
      stringValue(job.submission_deadline ?? job.submissionDeadline ?? job.deadline) || undefined,
    created_at: stringValue(job.created_at ?? job.createdAt),
    updated_at: stringValue(job.updated_at ?? job.updatedAt),
    published_at: stringValue(job.published_at ?? job.publishedAt) || undefined,
    closed_at: stringValue(job.closed_at ?? job.closedAt) || undefined,
    total_submissions: optionalNumber(job.total_submissions ?? job.applicationsCount),
    applications_count: optionalNumber(job.applications_count ?? job.applicationsCount),
    bookings_count: optionalNumber(job.bookings_count ?? job.bookingsCount),
    views_count: optionalNumber(job.views_count ?? job.viewsCount),
    is_deadline_passed: booleanValue(job.is_deadline_passed ?? job.isDeadlinePassed),
    can_accept_submissions: booleanValue(job.can_accept_submissions ?? job.canAcceptSubmissions),
  }
}

export function normalizeJobSearchPosts(rawPosts: unknown): JobPost[] {
  return Array.isArray(rawPosts) ? rawPosts.map(normalizeJobSearchPost) : []
}

export function normalizeJobPostListResponse(payload: unknown): JobPostListResponse {
  const data = unwrapApiData<Partial<JobPostListResponse> & { total?: number }>(payload)
  const posts = Array.isArray(data.posts) ? (data.posts as JobPost[]) : []

  return {
    posts,
    pagination: normalizePagination(data.pagination, posts.length),
  }
}

export function normalizeListMediaResponse(payload: unknown): ListMediaResponse {
  const data = unwrapApiData<Partial<ListMediaResponse>>(payload)
  const media = Array.isArray(data.media) ? data.media : []

  return {
    media,
    total: numberValue(data.total, media.length),
  }
}

export function normalizeMySubmissionsResponse(payload: unknown): MySubmissionsResponse {
  const data = unwrapApiData<Partial<MySubmissionsResponse>>(payload)
  const submissions = Array.isArray(data.submissions)
    ? (data.submissions as MySubmissionItem[])
    : []

  return {
    submissions,
    total: numberValue(data.total, submissions.length),
    page: numberValue(data.page, 1),
    page_size: numberValue(data.page_size, submissions.length || 20),
    total_pages: numberValue(data.total_pages, submissions.length > 0 ? 1 : 0),
    pending_count: numberValue(data.pending_count, 0),
    accepted_count: numberValue(data.accepted_count, 0),
    rejected_count: numberValue(data.rejected_count, 0),
  }
}

export function normalizeSubmissionListResponse(payload: unknown): SubmissionListResponse {
  const data = unwrapApiData<Partial<SubmissionListResponse>>(payload)
  const submissions = Array.isArray(data.submissions)
    ? (data.submissions as SubmissionResponse[])
    : []

  return {
    submissions,
    total: numberValue(data.total, submissions.length),
    page: numberValue(data.page, 1),
    page_size: numberValue(data.page_size, submissions.length || 20),
    total_pages: numberValue(data.total_pages, submissions.length > 0 ? 1 : 0),
  }
}

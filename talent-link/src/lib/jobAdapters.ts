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

function numberValue(value: unknown, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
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

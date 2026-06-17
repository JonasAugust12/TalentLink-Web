import type { JobPost, MySubmissionItem } from '@/types/job'

export function formatAttachmentSize(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

export function normalizePortfolioLinks(links: string[]): string[] {
  return links.map((link) => link.trim()).filter(Boolean)
}

export function getInvalidPortfolioLink(links: string[]): string | null {
  return (
    normalizePortfolioLinks(links).find((link) => {
      try {
        const url = new URL(link)
        return url.protocol !== 'http:' && url.protocol !== 'https:'
      } catch {
        return true
      }
    }) ?? null
  )
}

export type JobInteractionReason =
  | 'owner'
  | 'availability'
  | 'already_applied'
  | 'withdrawn'
  | 'not_published'
  | 'deadline_passed'
  | 'capacity_reached'
  | 'applications_closed'
  | null

export interface JobInteractionState {
  canApply: boolean
  canContact: boolean
  canSave: boolean
  isOwner: boolean
  primaryAction: 'apply' | 'contact' | 'manage' | 'view_application' | 'unavailable'
  reason: JobInteractionReason
  showApplicationCount: boolean
}

export function getJobInteractionState(
  job: JobPost,
  viewerId?: string | null,
  submission?: Pick<MySubmissionItem, 'status'> | null,
): JobInteractionState {
  const isOwner = job.viewer_is_owner ?? Boolean(viewerId && viewerId === job.creator_id)
  const submissionStatus = job.viewer_submission_status ?? submission?.status ?? null
  const hasApplied = job.viewer_has_applied ?? Boolean(submissionStatus)
  const isAvailability = job.post_type === 'availability'

  if (isOwner) {
    return {
      canApply: false,
      canContact: false,
      canSave: false,
      isOwner: true,
      primaryAction: 'manage',
      reason: 'owner',
      showApplicationCount: !isAvailability,
    }
  }

  if (isAvailability) {
    return {
      canApply: false,
      canContact: true,
      canSave: true,
      isOwner: false,
      primaryAction: 'contact',
      reason: 'availability',
      showApplicationCount: false,
    }
  }

  if (hasApplied) {
    return {
      canApply: false,
      canContact: true,
      canSave: true,
      isOwner: false,
      primaryAction: 'view_application',
      reason: submissionStatus === 'withdrawn' ? 'withdrawn' : 'already_applied',
      showApplicationCount: true,
    }
  }

  let reason: JobInteractionReason = null
  if (job.status !== 'published') reason = 'not_published'
  else if (job.is_deadline_passed) reason = 'deadline_passed'
  else if (job.max_submissions && getJobApplicationCount(job) >= job.max_submissions) {
    reason = 'capacity_reached'
  } else if (job.can_accept_submissions === false) reason = 'applications_closed'

  return {
    canApply: reason === null,
    canContact: true,
    canSave: true,
    isOwner: false,
    primaryAction: reason === null ? 'apply' : 'unavailable',
    reason,
    showApplicationCount: true,
  }
}

export function getJobApplicationCount(job: JobPost): number {
  return job.total_submissions ?? job.applications_count ?? 0
}

export async function loadAllMySubmissions(
  loadPage: (
    page: number,
    pageSize: number,
  ) => Promise<{
    submissions: MySubmissionItem[]
    total_pages: number
  }>,
  pageSize = 50,
): Promise<MySubmissionItem[]> {
  const firstPage = await loadPage(1, pageSize)
  if (firstPage.total_pages <= 1) return firstPage.submissions

  const remainingPages = await Promise.all(
    Array.from({ length: firstPage.total_pages - 1 }, (_, index) => loadPage(index + 2, pageSize)),
  )

  return [firstPage.submissions, ...remainingPages.map((page) => page.submissions)].flat()
}

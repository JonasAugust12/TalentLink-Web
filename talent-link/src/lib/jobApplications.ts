import type { MySubmissionItem, SubmissionDetailResponse, SubmissionResponse } from '@/types/job'

export const APPLICATION_STATUSES = [
  'pending_review',
  'under_review',
  'accepted',
  'rejected',
  'skipped',
  'withdrawn',
] as const

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number]
export type ApplicationStatusFilter = 'all' | ApplicationStatus

interface ApplicantIdentity {
  avatarUrl?: string
  displayName: string
  profileUsername?: string
}

export function formatApplicationDate(value?: string, locale?: string) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function getApplicantIdentity(
  submission: SubmissionResponse | SubmissionDetailResponse,
): ApplicantIdentity {
  const account = submission.applicant_account
  const profile = submission.creator_profile

  return {
    avatarUrl:
      account?.avatar_url ??
      profile?.avatar_url ??
      submission.creator_avatar ??
      submission.avatar_url,
    displayName:
      account?.display_name ??
      account?.full_name ??
      profile?.full_name ??
      submission.full_name ??
      'Anonymous applicant',
    profileUsername:
      account?.username ?? profile?.username ?? submission.creator_username ?? submission.username,
  }
}

export function getApplicationInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function filterApplications(
  submissions: MySubmissionItem[],
  filter: ApplicationStatusFilter,
) {
  return filter === 'all'
    ? submissions
    : submissions.filter((submission) => submission.status === filter)
}

export function getMyApplicationStats(submissions: MySubmissionItem[]) {
  return submissions.reduce(
    (stats, submission) => {
      stats.total += 1
      if (submission.status === 'accepted') stats.accepted += 1
      if (submission.status === 'rejected') stats.rejected += 1
      if (submission.status === 'pending_review' || submission.status === 'under_review') {
        stats.pending += 1
      }
      return stats
    },
    { accepted: 0, pending: 0, rejected: 0, total: 0 },
  )
}

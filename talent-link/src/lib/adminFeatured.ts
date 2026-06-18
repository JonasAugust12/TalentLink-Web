import type { FeaturedJob, FeaturedUser } from '@/types/admin'
import type { UserSearchDto } from '@/types/search'

export interface BulkFeatureResult {
  failed: number
  succeeded: number
}

export function getFeaturedPagination(total: number, limit: number, offset: number) {
  return {
    currentPage: Math.floor(offset / limit) + 1,
    totalPages: Math.ceil(total / limit),
  }
}

export function getFeaturedPageOffset(page: number, limit: number) {
  return (page - 1) * limit
}

export function getVisibleFeaturedPages(currentPage: number, totalPages: number, maxPages = 5) {
  return Array.from({ length: Math.min(maxPages, totalPages) }, (_, index) => {
    if (totalPages <= maxPages) return index + 1
    if (currentPage <= Math.ceil(maxPages / 2)) return index + 1
    if (currentPage >= totalPages - Math.floor(maxPages / 2)) {
      return totalPages - maxPages + 1 + index
    }
    return currentPage - Math.floor(maxPages / 2) + index
  })
}

export async function runBulkFeature(ids: string[], feature: (id: string) => Promise<unknown>) {
  const results = await Promise.allSettled(ids.map((id) => feature(id)))
  return results.reduce<BulkFeatureResult>(
    (summary, result) => {
      if (result.status === 'fulfilled') summary.succeeded += 1
      else summary.failed += 1
      return summary
    },
    { failed: 0, succeeded: 0 },
  )
}

export function getFeaturedUsers(response: {
  data?: { users?: FeaturedUser[] | { users?: FeaturedUser[] }; total?: number }
}) {
  const users = response.data?.users
  const featuredUsers = Array.isArray(users) ? users : (users?.users ?? [])
  return {
    total: response.data?.total ?? 0,
    users: featuredUsers.map((user) => ({ ...user, is_featured: true })),
  }
}

export function getFeaturedJobs(response: {
  data?: { jobs?: FeaturedJob[]; posts?: FeaturedJob[]; total?: number }
}) {
  const jobs = response.data?.jobs ?? response.data?.posts ?? []
  return {
    jobs: jobs.map((job) => ({ ...job, is_featured: true })),
    total: response.data?.total ?? 0,
  }
}

export function mapSearchResultToFeaturedUser(user: UserSearchDto): FeaturedUser {
  return {
    id: user.id,
    display_name: user.displayName,
    username: user.username,
    role: user.role,
    avatar_url: user.avatarUrl,
    is_verified: user.isValidated,
    is_featured: false,
    created_at: '',
    brief_bio: user.briefBio,
    city: user.location,
    country: '',
    genres: user.genres?.map((genre) => ({
      ...genre,
      created_at: '',
      updated_at: '',
    })),
  }
}

export function mapSearchResultToFeaturedJob(job: Record<string, unknown>): FeaturedJob {
  return {
    id: String(job.id ?? ''),
    title: String(job.title ?? ''),
    post_type: (job.post_type ?? job.postType ?? 'job_offer') as FeaturedJob['post_type'],
    status: (job.status ?? 'published') as FeaturedJob['status'],
    visibility: (job.visibility ?? 'public') as FeaturedJob['visibility'],
    creator_id: String(job.creator_id ?? job.creatorId ?? ''),
    creator_role: String(job.creator_role ?? job.creatorRole ?? ''),
    creator_username: (job.creator_username ?? job.creatorUsername) as string | undefined,
    creator_display_name: (job.creator_display_name ??
      job.creatorDisplayName ??
      job.creator_name) as string | undefined,
    creator_avatar_url: (job.creator_avatar_url ?? job.creatorAvatarUrl ?? job.creator_avatar) as
      | string
      | undefined,
    created_at: String(job.created_at ?? job.createdAt ?? ''),
    updated_at: String(job.updated_at ?? job.updatedAt ?? ''),
    is_featured: Boolean(job.is_featured),
    location: job.location as string | undefined,
    location_type: (job.location_type ?? job.locationType) as FeaturedJob['location_type'],
    brief_description: (job.brief_description ?? job.description) as string | undefined,
    genres: job.genres as string[] | undefined,
    budget_min: (job.budget_min ?? job.budgetMin) as number | undefined,
    budget_max: (job.budget_max ?? job.budgetMax) as number | undefined,
    budget_currency: (job.budget_currency ?? job.budgetCurrency) as FeaturedJob['budget_currency'],
    views_count: (job.views_count ?? job.viewsCount) as number | undefined,
    total_submissions: (job.total_submissions ??
      job.applications_count ??
      job.applicationsCount) as number | undefined,
    deadline: job.deadline as string | undefined,
    type: job.type as FeaturedJob['type'],
  }
}

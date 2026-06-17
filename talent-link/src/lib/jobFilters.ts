import type { JobPost, JobPostFilters } from '@/types/job'

export const CREATOR_JOB_FILTER_PAGE_SIZE = 100

interface CreatorJobIdentity {
  avatar_url?: string
  display_name?: string
  id: string
  role?: string
  username?: string
}

export function createPublishedCreatorJobFilters(creatorId: string, pageSize = 3): JobPostFilters {
  return {
    creator_id: creatorId,
    status: 'published',
    visibility: 'public',
    page: 1,
    page_size: pageSize,
    sort_by: 'created_at',
    sort_order: 'desc',
  }
}

export function buildCreatorJobsHref(creatorId: string): string {
  return `/jobs?creator_id=${encodeURIComponent(creatorId)}`
}

export function filterJobsByCreator(jobs: JobPost[], creatorId: string): JobPost[] {
  return jobs.filter((job) => job.creator_id === creatorId)
}

export function applyCreatorIdentityToJobs(
  jobs: JobPost[],
  creator: CreatorJobIdentity | null | undefined,
): JobPost[] {
  if (!creator) return jobs

  return jobs.map((job) => ({
    ...job,
    creator_avatar: creator.avatar_url || job.creator_avatar,
    creator_avatar_url: creator.avatar_url || job.creator_avatar_url,
    creator_display_name: creator.display_name || job.creator_display_name,
    creator_id: creator.id || job.creator_id,
    creator_role: creator.role || job.creator_role,
    creator_username: creator.username || job.creator_username,
  }))
}

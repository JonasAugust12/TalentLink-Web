import type { JobPostFilters } from '@/types/job'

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

import { jobService } from '@/services/jobService'
import { userService } from '@/services/userService'
import JobPoolClient from './JobPoolClient'
import { JobSearchRequest, JobPost } from '@/types/job'
import { Metadata } from 'next'
import {
  CREATOR_JOB_FILTER_PAGE_SIZE,
  applyCreatorIdentityToJobs,
  createPublishedCreatorJobFilters,
  filterJobsByCreator,
} from '@/lib/jobFilters'
import { normalizeJobSearchPosts } from '@/lib/jobAdapters'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.soundspal.com'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Find Music Jobs & Gigs',
  description:
    'Browse the latest creative jobs, auditions, and gigs. Find your next opportunity in the entertainment industry on Soundspal.',
  alternates: {
    canonical: `${APP_URL}/jobs`,
  },
  openGraph: {
    url: `${APP_URL}/jobs`,
  },
}

interface JobPoolPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

function firstParam(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? '') : (value ?? '')
}

async function getCreatorIdentity(creatorId: string, jobs: JobPost[]) {
  const username = jobs.find((job) => job.creator_username)?.creator_username

  if (username) return userService.getUserByUsername(username).catch(() => null)

  return userService.getUser(creatorId).catch(() => null)
}

export default async function JobPoolPage({ searchParams }: JobPoolPageProps) {
  // const t = await getTranslations('JobPool')

  // Initial fetch server-side
  let initialJobs: JobPost[] = []

  try {
    const params = (await searchParams) || {}
    const creatorId = firstParam(params.creator_id)

    if (creatorId) {
      const result = await jobService.listJobs(
        createPublishedCreatorJobFilters(creatorId, CREATOR_JOB_FILTER_PAGE_SIZE),
      )
      const creatorJobs = filterJobsByCreator(result.posts, creatorId)
      const creator = await getCreatorIdentity(creatorId, creatorJobs)
      initialJobs = applyCreatorIdentityToJobs(creatorJobs, creator)
    } else {
      const initialRequest: JobSearchRequest = {
        query: undefined,
        status: 'published',
        isActive: true,
        page: 1,
        pageSize: 20,
        sortBy: 'created_at',
        sortOrder: 'desc',
      }

      const searchResult = await jobService.searchJobsAdvanced(initialRequest)

      initialJobs = normalizeJobSearchPosts(searchResult.jobPosts)
    }
  } catch (error) {
    console.error('Failed to fetch initial jobs:', error)
    // Render with empty list if fetch fails
  }

  return <JobPoolClient initialJobs={initialJobs} />
}

'use client'
import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { jobService } from '@/services/jobService'
import { userService } from '@/services/userService'
import {
  CREATOR_JOB_FILTER_PAGE_SIZE,
  applyCreatorIdentityToJobs,
  createPublishedCreatorJobFilters,
  filterJobsByCreator,
} from '@/lib/jobFilters'
import { normalizeJobSearchPosts } from '@/lib/jobAdapters'
import type { JobSearchRequest } from '@/types/job'
import { useSavedJobs } from '@/hooks/useSavedJobs'
import ApplicationDialog from '@/components/jobs/ApplicationDialog'
import { buildLoginHref } from '@/lib/authRedirect'
import { useAuthStore } from '@/stores/authStore'
import { JobPoolFilters } from './_components/JobPoolFilters'
import { JobPoolHero } from './_components/JobPoolHero'
import { JobPoolResults } from './_components/JobPoolResults'
import {
  BUDGET_RANGE_DEFAULT,
  type ExperienceFilter,
  type JobType,
  type JobWithCreator,
  type LocationTypeFilter,
  type RecruitmentFilter,
} from './_components/jobPoolTypes'

interface JobPoolClientProps {
  initialJobs: JobWithCreator[]
}

const JobPoolClient = ({ initialJobs = [] }: JobPoolClientProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const tCommon = useTranslations('Common')

  // -- Search State --
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('all')
  const [selectedLocation, setSelectedLocation] = useState('all')
  const [selectedLocationType, setSelectedLocationType] = useState<LocationTypeFilter>('all')
  const [selectedExperience, setSelectedExperience] = useState<ExperienceFilter>('all')
  const [selectedRecruitment, setSelectedRecruitment] = useState<RecruitmentFilter>('all')
  const [budgetRange, setBudgetRange] = useState<[number, number]>([...BUDGET_RANGE_DEFAULT])
  const [activeTab, setActiveTab] = useState<JobType>('all')
  const { savedJobs, toggleSave, isJobSaved } = useSavedJobs()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isInitialized = useAuthStore((state) => state.isInitialized)
  const creatorIdFilter = searchParams.get('creator_id') || ''
  const currentPath = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`

  // Initialize jobs with initialJobs
  const [jobs, setJobs] = useState<JobWithCreator[]>(initialJobs)
  const [availableGenres, setAvailableGenres] = useState<string[]>([])

  // Loading state:
  // If we have initialJobs and no filters changed yet, we might not need to show loading initially.
  // However, the original logic fetched on mount. We should respect initialJobs if provided.
  const [loading, setLoading] = useState(false)

  // Track if it's the first render to avoid double fetching if initialJobs are present
  const isFirstRender = useRef(true)

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Debounce search input
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearch(searchQuery)
    }, 500) // 500ms debounce

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [searchQuery])

  // Fetch jobs from API using Search and Matching Service
  const fetchJobs = useCallback(async () => {
    setLoading(true)
    try {
      if (creatorIdFilter) {
        const response = await jobService.listJobs({
          ...createPublishedCreatorJobFilters(creatorIdFilter, CREATOR_JOB_FILTER_PAGE_SIZE),
          ...(selectedGenre !== 'all' ? { genres: [selectedGenre] } : {}),
          ...(selectedLocation !== 'all' ? { location: selectedLocation } : {}),
          ...(selectedLocationType !== 'all' ? { location_type: selectedLocationType } : {}),
          ...(selectedExperience !== 'all' ? { experience_level: selectedExperience } : {}),
          ...(budgetRange[0] > BUDGET_RANGE_DEFAULT[0] ? { budget_min: budgetRange[0] } : {}),
          ...(budgetRange[1] < BUDGET_RANGE_DEFAULT[1] ? { budget_max: budgetRange[1] } : {}),
        })
        const filteredCreatorJobs = filterJobsByCreator(response.posts, creatorIdFilter)
        const creatorUsername = filteredCreatorJobs.find(
          (job) => job.creator_username,
        )?.creator_username
        const creator = creatorUsername
          ? await userService.getUserByUsername(creatorUsername).catch(() => null)
          : await userService.getUser(creatorIdFilter).catch(() => null)
        const creatorJobs = applyCreatorIdentityToJobs(filteredCreatorJobs, creator)
        const query = debouncedSearch.trim().toLowerCase()
        const nextJobs = query
          ? creatorJobs.filter((job) =>
              [job.title, job.brief_description, job.description]
                .filter(Boolean)
                .some((value) => value?.toLowerCase().includes(query)),
            )
          : creatorJobs

        setJobs(nextJobs)
        return
      }

      // Build search request
      const searchRequest: JobSearchRequest = {
        query: debouncedSearch.trim() || undefined,
        status: 'published', // Only show active jobs
        isActive: true,
        page: 1,
        pageSize: 20,
        sortBy: 'created_at',
        sortOrder: 'desc',
      }

      if (activeTab !== 'all' && activeTab !== 'saved') {
        searchRequest.type = activeTab
      }

      // Add genre filter
      if (selectedGenre !== 'all') {
        searchRequest.genres = [selectedGenre.toLowerCase()]
      }

      // Add location filter
      if (selectedLocation !== 'all') {
        searchRequest.location = selectedLocation
      }

      if (selectedLocationType !== 'all') {
        searchRequest.locationType = selectedLocationType
      }

      if (selectedExperience !== 'all') {
        searchRequest.experienceLevel = selectedExperience
      }

      if (selectedRecruitment !== 'all') {
        searchRequest.recruitmentType = selectedRecruitment
      }

      const isBudgetFiltered =
        budgetRange[0] > BUDGET_RANGE_DEFAULT[0] || budgetRange[1] < BUDGET_RANGE_DEFAULT[1]

      if (isBudgetFiltered) {
        searchRequest.budgetMin = budgetRange[0]
        searchRequest.budgetMax = budgetRange[1]
      }

      const searchResult = await jobService.searchJobsAdvanced(searchRequest)

      const mappedJobs = normalizeJobSearchPosts(searchResult.jobPosts)

      setJobs(mappedJobs)
    } catch (error) {
      console.error('Failed to fetch jobs', error)
      setJobs([])
    } finally {
      setLoading(false)
    }
  }, [
    debouncedSearch,
    selectedGenre,
    selectedLocation,
    selectedLocationType,
    selectedExperience,
    selectedRecruitment,
    activeTab,
    budgetRange,
    creatorIdFilter,
  ])

  // Fetch jobs when filters or search change
  useEffect(() => {
    // Skip initial fetch if we have initial data and it's the first render
    // CAUTION: If initialData is filtered/sorted differently than default state, we might mismatch.
    // Assuming page.tsx provides data matching default 'all' state.
    if (isFirstRender.current && initialJobs.length > 0 && !creatorIdFilter) {
      isFirstRender.current = false
      return
    }

    if (activeTab !== 'saved') {
      fetchJobs()
    } else {
      setLoading(false)
    }
  }, [activeTab, creatorIdFilter, fetchJobs, initialJobs.length])

  // Load genres from API (independent of current job list)
  useEffect(() => {
    let active = true
    const loadGenres = async () => {
      try {
        const genres = await userService.getGenres()
        if (!active) return
        setAvailableGenres(genres.map((g) => g.name).sort())
      } catch (error) {
        console.error('Failed to load genres', error)
      }
    }
    loadGenres()
    return () => {
      active = false
    }
  }, [])

  const filteredJobs = useMemo(() => {
    let filtered = jobs

    // Filter by tab (type field - looking for roles)
    if (activeTab === 'saved') {
      filtered = jobs.filter((j) => savedJobs.has(j.id))
    } else if (activeTab !== 'all') {
      filtered = jobs.filter((j) => {
        return j.type === activeTab
      })
    }

    return filtered
  }, [jobs, activeTab, savedJobs])

  const isBudgetFiltered =
    budgetRange[0] > BUDGET_RANGE_DEFAULT[0] || budgetRange[1] < BUDGET_RANGE_DEFAULT[1]

  const hasActiveFilters =
    searchQuery !== '' ||
    selectedGenre !== 'all' ||
    selectedLocation !== 'all' ||
    selectedLocationType !== 'all' ||
    selectedExperience !== 'all' ||
    selectedRecruitment !== 'all' ||
    isBudgetFiltered

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedGenre('all')
    setSelectedLocation('all')
    setSelectedLocationType('all')
    setSelectedExperience('all')
    setSelectedRecruitment('all')
    setBudgetRange([...BUDGET_RANGE_DEFAULT])
  }

  const handleViewDetails = (jobId: string) => {
    router.push(`/jobs/${jobId}`)
  }

  // State for application dialog
  const [applicationDialogJob, setApplicationDialogJob] = useState<JobWithCreator | null>(null)

  const handleApply = (job: JobWithCreator) => {
    if (!isInitialized) return
    if (!isAuthenticated) {
      router.push(buildLoginHref(currentPath))
      return
    }

    setApplicationDialogJob(job)
  }

  return (
    <div className="min-h-screen relative">
      <JobPoolHero />

      <div className="w-full bg-linear-to-br from-muted/50 via-muted/30 to-muted/40 relative">
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-primary/3 to-transparent pointer-events-none" />
        <div className="mx-auto w-full max-w-[1320px] px-4 md:px-6 py-8 md:py-10 relative z-10">
          <div className="flex flex-col lg:flex-row gap-6 relative">
            <JobPoolFilters
              availableGenres={availableGenres}
              budgetRange={budgetRange}
              hasActiveFilters={hasActiveFilters}
              searchQuery={searchQuery}
              selectedExperience={selectedExperience}
              selectedGenre={selectedGenre}
              selectedLocationType={selectedLocationType}
              selectedRecruitment={selectedRecruitment}
              onBudgetRangeChange={setBudgetRange}
              onClearFilters={clearFilters}
              onExperienceChange={setSelectedExperience}
              onGenreChange={setSelectedGenre}
              onLocationTypeChange={setSelectedLocationType}
              onRecruitmentChange={setSelectedRecruitment}
              onSearchQueryChange={setSearchQuery}
            />

            <div className="flex-1 min-w-0">
              <JobPoolResults
                activeTab={activeTab}
                animationKey={`${debouncedSearch}-${selectedGenre}-${selectedLocation}-${selectedLocationType}-${selectedExperience}-${selectedRecruitment}`}
                hasActiveFilters={hasActiveFilters}
                jobs={filteredJobs}
                loading={loading}
                isJobSaved={isJobSaved}
                onApply={handleApply}
                onClearFilters={clearFilters}
                onTabChange={setActiveTab}
                onToggleSave={toggleSave}
                onViewDetails={handleViewDetails}
              />
            </div>
          </div>
        </div>
      </div>

      <ApplicationDialog
        open={!!applicationDialogJob}
        onOpenChange={(open: boolean) => !open && setApplicationDialogJob(null)}
        jobId={applicationDialogJob?.id || ''}
        jobTitle={applicationDialogJob?.title || ''}
        companyName={applicationDialogJob?.creator_display_name || tCommon('unknown')}
      />
    </div>
  )
}

export default JobPoolClient

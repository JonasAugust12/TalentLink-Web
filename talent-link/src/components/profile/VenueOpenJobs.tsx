'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  Banknote,
  BriefcaseBusiness,
  CalendarDays,
  Loader2,
  MapPin,
} from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { jobService } from '@/services/jobService'
import {
  CREATOR_JOB_FILTER_PAGE_SIZE,
  buildCreatorJobsHref,
  createPublishedCreatorJobFilters,
  filterJobsByCreator,
} from '@/lib/jobFilters'
import { formatJobBudget, formatJobDate } from '@/lib/profileJobs'
import type { JobPost } from '@/types/job'
import { ProfileEmptyState } from './ProfileEmptyState'
import { ProfileSection } from './ProfileSection'

interface VenueOpenJobsProps {
  venueId: string
}

interface VenueOpenJobsContentProps {
  error?: boolean
  jobs: JobPost[]
  loading: boolean
  labels: {
    empty: string
    error: string
    loading: string
    negotiable: string
    openJobs: string
    upTo: string
    viewAll: string
    viewJob: string
  }
  locale: string
  viewAllHref: string
}

export function VenueOpenJobs({ venueId }: VenueOpenJobsProps) {
  const t = useTranslations('Profile.venueJobs')
  const tCommon = useTranslations('Common')
  const [jobs, setJobs] = useState<JobPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true

    const loadJobs = async () => {
      setLoading(true)
      setError(false)
      try {
        const response = await jobService.listJobs(
          createPublishedCreatorJobFilters(venueId, CREATOR_JOB_FILTER_PAGE_SIZE),
        )
        if (!active) return
        setJobs(filterJobsByCreator(response.posts, venueId).slice(0, 3))
      } catch {
        if (!active) return
        setError(true)
        setJobs([])
      } finally {
        if (active) setLoading(false)
      }
    }

    loadJobs()
    return () => {
      active = false
    }
  }, [venueId])

  return (
    <VenueOpenJobsContent
      error={error}
      jobs={jobs}
      loading={loading}
      locale={tCommon('locale')}
      viewAllHref={buildCreatorJobsHref(venueId)}
      labels={{
        empty: t('empty'),
        error: t('error'),
        loading: t('loading'),
        negotiable: t('negotiable'),
        openJobs: t('title'),
        upTo: tCommon('upTo'),
        viewAll: t('viewAll'),
        viewJob: t('viewJob'),
      }}
    />
  )
}

export function VenueOpenJobsContent({
  error = false,
  jobs,
  labels,
  loading,
  locale,
  viewAllHref,
}: VenueOpenJobsContentProps) {
  return (
    <ProfileSection
      title={labels.openJobs}
      action={
        jobs.length > 0 ? (
          <Button variant="outline" size="sm" asChild>
            <Link href={viewAllHref} className="gap-2">
              {labels.viewAll}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        ) : null
      }
    >
      {loading ? (
        <Card className="border-border/50 bg-card shadow-xs">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              {labels.loading}
            </div>
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </CardContent>
        </Card>
      ) : error ? (
        <ProfileEmptyState icon={BriefcaseBusiness} message={labels.error} />
      ) : jobs.length === 0 ? (
        <ProfileEmptyState icon={BriefcaseBusiness} message={labels.empty} />
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const date = formatJobDate(job.submission_deadline || job.deadline, locale)
            return (
              <Card
                key={job.id}
                className="border-border/50 bg-card shadow-xs transition-shadow hover:shadow-md"
              >
                <CardContent className="p-5">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 font-semibold text-foreground">{job.title}</h3>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                        {job.location ? (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-4 w-4" />
                            {job.location}
                          </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1.5">
                          <Banknote className="h-4 w-4" />
                          {formatJobBudget(job, {
                            locale,
                            negotiableLabel: labels.negotiable,
                            upToLabel: labels.upTo,
                          })}
                        </span>
                        {date ? (
                          <span className="inline-flex items-center gap-1.5">
                            <CalendarDays className="h-4 w-4" />
                            {date}
                          </span>
                        ) : null}
                      </div>
                    </div>
                    <Button asChild size="sm" className="shrink-0">
                      <Link href={`/jobs/${job.id}`}>{labels.viewJob}</Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </ProfileSection>
  )
}

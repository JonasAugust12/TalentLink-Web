'use client'

import Link from 'next/link'
import { Briefcase } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { MyJobPostCard } from './MyJobPostCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { JobLifecycleAction, MyJobStatusFilter } from '@/lib/myJobPosts'
import type { JobPost } from '@/types/job'

const FILTERS = ['all', 'published', 'draft', 'closed'] as const

interface MyJobPostsListProps {
  error: string | null
  filter: MyJobStatusFilter
  jobs: JobPost[]
  loading: boolean
  onAction: (job: JobPost, action: JobLifecycleAction) => void
  onFilterChange: (filter: MyJobStatusFilter) => void
  onRetry: () => void
  onShare: (job: JobPost) => void
}

export function MyJobPostsList({
  error,
  filter,
  jobs,
  loading,
  onAction,
  onFilterChange,
  onRetry,
  onShare,
}: MyJobPostsListProps) {
  const t = useTranslations('MyPosts')
  const tCommon = useTranslations('Common')

  return (
    <Card className="shadow-sm">
      <CardContent className="p-0">
        <Tabs value={filter} onValueChange={(value) => onFilterChange(value as MyJobStatusFilter)}>
          <div className="flex flex-col gap-4 border-b p-4 md:flex-row md:items-center md:justify-between">
            <TabsList className="grid w-full max-w-md grid-cols-4">
              {FILTERS.map((status) => (
                <TabsTrigger key={status} value={status}>
                  {t(`tabs.${status}`)}
                </TabsTrigger>
              ))}
            </TabsList>
            <p className="text-sm text-muted-foreground">
              {t('listingCount', { count: jobs.length })}
            </p>
          </div>

          <TabsContent value={filter} className="m-0">
            {loading ? (
              <div className="space-y-4 p-4 md:p-6">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-56 w-full rounded-md" />
                ))}
              </div>
            ) : error ? (
              <div className="p-10 text-center">
                <p className="mb-4 text-muted-foreground">{error}</p>
                <Button onClick={onRetry}>{tCommon('tryAgain')}</Button>
              </div>
            ) : jobs.length === 0 ? (
              <div className="space-y-4 p-10 text-center">
                <Briefcase className="mx-auto h-10 w-10 text-muted-foreground" />
                <div>
                  <h2 className="font-semibold">{t(`empty.${filter}.title`)}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t(`empty.${filter}.description`)}
                  </p>
                </div>
                <Button asChild>
                  <Link href="/jobs/post">{t('createJob')}</Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y">
                {jobs.map((job) => (
                  <MyJobPostCard key={job.id} job={job} onAction={onAction} onShare={onShare} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

'use client'

import Link from 'next/link'
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  MessageCircle,
  Undo2,
} from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { ApplicationStatusBadge } from '../../_components/ApplicationStatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  formatApplicationDate,
  getAcceptedPosterMessageHref,
  type ApplicationStatusFilter,
} from '@/lib/jobApplications'
import type { MySubmissionItem } from '@/types/job'

const FILTERS = ['all', 'pending_review', 'accepted', 'rejected', 'withdrawn'] as const

interface MyApplicationsListProps {
  error: string | null
  filter: ApplicationStatusFilter
  loading: boolean
  onFilterChange: (filter: ApplicationStatusFilter) => void
  onOpenDetail: (id: string) => void
  onRetry: () => void
  onWithdraw: (submission: MySubmissionItem) => void
  page: number
  submissions: MySubmissionItem[]
  totalPages: number
  totalResults: number
  onPageChange: (page: number) => void
}

export function MyApplicationsList({
  error,
  filter,
  loading,
  onFilterChange,
  onOpenDetail,
  onRetry,
  onWithdraw,
  page,
  submissions,
  totalPages,
  totalResults,
  onPageChange,
}: MyApplicationsListProps) {
  const locale = useLocale()
  const t = useTranslations('MyApplications')
  const tCommon = useTranslations('Common')

  return (
    <Card className="shadow-sm">
      <CardContent className="p-0">
        <Tabs
          value={filter}
          onValueChange={(value) => onFilterChange(value as ApplicationStatusFilter)}
        >
          <div className="flex flex-col gap-4 border-b p-4 md:flex-row md:items-center md:justify-between">
            <TabsList className="grid h-auto w-full max-w-xl grid-cols-2 sm:grid-cols-5">
              {FILTERS.map((status) => (
                <TabsTrigger key={status} value={status}>
                  {t(`tabs.${status}`)}
                </TabsTrigger>
              ))}
            </TabsList>
            <p className="text-sm text-muted-foreground">
              {t('summary.count', { count: totalResults })}
            </p>
          </div>

          <TabsContent value={filter} className="m-0">
            {loading ? (
              <ApplicationSkeleton />
            ) : error ? (
              <ApplicationError
                message={error}
                retryLabel={tCommon('tryAgain')}
                onRetry={onRetry}
              />
            ) : submissions.length === 0 ? (
              <div className="space-y-4 p-10 text-center">
                <Briefcase className="mx-auto h-10 w-10 text-muted-foreground" />
                <div>
                  <h2 className="font-semibold">{t('noApplications.title')}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {filter === 'all'
                      ? t('noApplications.description')
                      : t('noApplications.filtered', { status: t(`tabs.${filter}`) })}
                  </p>
                </div>
                <Button asChild>
                  <Link href="/jobs">{t('noApplications.exploreButton')}</Link>
                </Button>
              </div>
            ) : (
              <div className="divide-y">
                {submissions.map((submission) => {
                  const messageHref = getAcceptedPosterMessageHref(submission)
                  return (
                    <article key={submission.id} className="space-y-4 p-4 md:p-6">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h2 className="text-lg font-semibold">
                            {submission.job?.title ?? t('jobUnavailable')}
                          </h2>
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            <ApplicationStatusBadge status={submission.status} />
                            <span>
                              {t('appliedOn', {
                                date: formatApplicationDate(submission.created_at, locale),
                              })}
                            </span>
                            {submission.reviewed_at && (
                              <span>
                                {t('reviewedOn', {
                                  date: formatApplicationDate(submission.reviewed_at, locale),
                                })}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {submission.rejection_reason && (
                        <div className="rounded-md border border-destructive/20 bg-destructive/10 p-3">
                          <p className="text-sm font-medium text-destructive">
                            {t('rejectionReasonTitle')}
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            {submission.rejection_reason}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        {messageHref && (
                          <Button asChild>
                            <Link href={messageHref}>
                              <MessageCircle className="mr-2 h-4 w-4" />
                              {t('actions.messagePoster')}
                            </Link>
                          </Button>
                        )}
                        {submission.job && (
                          <Button variant="ghost" asChild>
                            <Link href={`/jobs/${submission.job.id}`}>
                              <Eye className="mr-2 h-4 w-4" />
                              {t('actions.viewJob')}
                            </Link>
                          </Button>
                        )}
                        <Button variant="outline" onClick={() => onOpenDetail(submission.id)}>
                          <FileText className="mr-2 h-4 w-4" />
                          {t('actions.viewApplication')}
                        </Button>
                        {submission.can_withdraw && (
                          <Button variant="outline" onClick={() => onWithdraw(submission)}>
                            <Undo2 className="mr-2 h-4 w-4" />
                            {t('actions.withdraw')}
                          </Button>
                        )}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
            {!loading && !error && totalPages > 1 && (
              <div className="flex items-center justify-between border-t p-4">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => onPageChange(page - 1)}
                >
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  {tCommon('previous')}
                </Button>
                <span className="text-sm text-muted-foreground">
                  {t('pagination', { page, totalPages })}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => onPageChange(page + 1)}
                >
                  {tCommon('next')}
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function ApplicationSkeleton() {
  return (
    <div className="space-y-4 p-4 md:p-6">
      {Array.from({ length: 3 }).map((_, index) => (
        <Skeleton key={index} className="h-32 w-full rounded-md" />
      ))}
    </div>
  )
}

function ApplicationError({
  message,
  onRetry,
  retryLabel,
}: {
  message: string
  onRetry: () => void
  retryLabel: string
}) {
  return (
    <div className="p-10 text-center">
      <p className="mb-4 text-muted-foreground">{message}</p>
      <Button onClick={onRetry}>{retryLabel}</Button>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { Check, Eye, MessageCircle, Users, X } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { ApplicationStatusBadge } from '../../../_components/ApplicationStatusBadge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  formatApplicationDate,
  getAcceptedApplicantMessageHref,
  getApplicantIdentity,
  getApplicationInitials,
  type ApplicationStatusFilter,
} from '@/lib/jobApplications'
import { resolveMediaUrl } from '@/lib/utils'
import type { SubmissionResponse } from '@/types/job'

const FILTERS = ['all', 'pending_review', 'accepted', 'rejected'] as const

interface JobApplicationsListProps {
  error: string | null
  filter: ApplicationStatusFilter
  loading: boolean
  onFilterChange: (filter: ApplicationStatusFilter) => void
  onOpenDetail: (id: string) => void
  onRetry: () => void
  onReview: (submission: SubmissionResponse, action: 'accept' | 'reject') => void
  processing?: boolean
  jobTitle?: string
  submissions: SubmissionResponse[]
}

export function JobApplicationsList({
  error,
  filter,
  loading,
  onFilterChange,
  onOpenDetail,
  onRetry,
  onReview,
  processing = false,
  jobTitle,
  submissions,
}: JobApplicationsListProps) {
  const locale = useLocale()
  const t = useTranslations('JobApplications')
  const tCommon = useTranslations('Common')

  return (
    <Card className="shadow-sm">
      <CardContent className="p-0">
        <Tabs
          value={filter}
          onValueChange={(value) => onFilterChange(value as ApplicationStatusFilter)}
        >
          <div className="flex flex-col gap-4 border-b p-4 md:flex-row md:items-center md:justify-between">
            <TabsList className="grid w-full max-w-md grid-cols-4">
              {FILTERS.map((status) => (
                <TabsTrigger key={status} value={status}>
                  {t(`tabs.${status}`)}
                </TabsTrigger>
              ))}
            </TabsList>
            <p className="text-sm text-muted-foreground">
              {t('count', { count: submissions.length })}
            </p>
          </div>

          <TabsContent value={filter} className="m-0">
            {loading ? (
              <div className="space-y-4 p-4 md:p-6">
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} className="h-40 w-full rounded-md" />
                ))}
              </div>
            ) : error ? (
              <div className="p-10 text-center">
                <p className="mb-4 text-muted-foreground">{error}</p>
                <Button onClick={onRetry}>{tCommon('tryAgain')}</Button>
              </div>
            ) : submissions.length === 0 ? (
              <div className="space-y-3 p-10 text-center">
                <Users className="mx-auto h-10 w-10 text-muted-foreground" />
                <h2 className="font-semibold">{t('empty.title')}</h2>
                <p className="text-sm text-muted-foreground">
                  {filter === 'all'
                    ? t('empty.description')
                    : t('empty.filtered', { status: t(`tabs.${filter}`) })}
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {submissions.map((submission) => {
                  const identity = getApplicantIdentity(submission)
                  const messageHref = getAcceptedApplicantMessageHref(submission, jobTitle)
                  return (
                    <article key={submission.id} className="space-y-4 p-4 md:p-6">
                      <div className="flex flex-col gap-4 md:flex-row md:justify-between">
                        <div className="flex min-w-0 gap-4">
                          {identity.profileUsername ? (
                            <Link
                              href={`/profile/${identity.profileUsername}`}
                              className="shrink-0"
                            >
                              <ApplicantAvatar identity={identity} />
                            </Link>
                          ) : (
                            <ApplicantAvatar identity={identity} />
                          )}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              {identity.profileUsername ? (
                                <Link
                                  href={`/profile/${identity.profileUsername}`}
                                  className="truncate text-lg font-semibold hover:text-primary"
                                >
                                  {identity.displayName}
                                </Link>
                              ) : (
                                <span className="truncate text-lg font-semibold">
                                  {identity.displayName}
                                </span>
                              )}
                              <ApplicationStatusBadge status={submission.status} />
                            </div>
                            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                              {submission.email && <span>{submission.email}</span>}
                              {submission.phone_number && <span>{submission.phone_number}</span>}
                              <span>
                                {t('appliedOn', {
                                  date: formatApplicationDate(submission.created_at, locale),
                                })}
                              </span>
                            </div>
                            {submission.cover_letter && (
                              <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                                {submission.cover_letter}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap gap-2">
                          {submission.can_be_reviewed && (
                            <>
                              <Button
                                size="sm"
                                disabled={processing}
                                onClick={() => onReview(submission, 'accept')}
                              >
                                <Check className="mr-1 h-4 w-4" />
                                {t('actions.accept')}
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={processing}
                                onClick={() => onReview(submission, 'reject')}
                              >
                                <X className="mr-1 h-4 w-4" />
                                {t('actions.reject')}
                              </Button>
                            </>
                          )}
                          {messageHref && (
                            <Button size="sm" asChild>
                              <Link href={messageHref}>
                                <MessageCircle className="mr-1 h-4 w-4" />
                                {t('actions.messageApplicant')}
                              </Link>
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onOpenDetail(submission.id)}
                          >
                            <Eye className="mr-1 h-4 w-4" />
                            {t('actions.view')}
                          </Button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function ApplicantAvatar({ identity }: { identity: ReturnType<typeof getApplicantIdentity> }) {
  return (
    <Avatar className="h-12 w-12 shrink-0 rounded-lg">
      {identity.avatarUrl && (
        <AvatarImage
          src={
            identity.avatarUrl.startsWith('http')
              ? identity.avatarUrl
              : resolveMediaUrl(identity.avatarUrl)
          }
          alt={identity.displayName}
          className="object-cover"
        />
      )}
      <AvatarFallback className="rounded-lg">
        {getApplicationInitials(identity.displayName)}
      </AvatarFallback>
    </Avatar>
  )
}

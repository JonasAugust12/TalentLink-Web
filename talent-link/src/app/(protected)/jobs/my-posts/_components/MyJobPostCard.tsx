'use client'

import Link from 'next/link'
import { Archive, Edit, ExternalLink, Eye, Rocket, Trash2, Users } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  formatMyJobCompensation,
  formatMyJobDate,
  getJobApplicationCount,
  getJobLifecycleActions,
  type JobLifecycleAction,
} from '@/lib/myJobPosts'
import type { JobPost } from '@/types/job'

const STATUS_VARIANTS: Record<
  JobPost['status'],
  'default' | 'secondary' | 'outline' | 'destructive'
> = {
  cancelled: 'destructive',
  closed: 'outline',
  completed: 'outline',
  draft: 'secondary',
  published: 'default',
}

interface MyJobPostCardProps {
  job: JobPost
  onAction: (job: JobPost, action: JobLifecycleAction) => void
  onShare: (job: JobPost) => void
}

export function MyJobPostCard({ job, onAction, onShare }: MyJobPostCardProps) {
  const locale = useLocale()
  const t = useTranslations('MyPosts')
  const tOptions = useTranslations('options')
  const compensation = formatMyJobCompensation(job, locale)
  const applicationCount = getJobApplicationCount(job)
  const lifecycleActions = getJobLifecycleActions(job)
  const acceptsApplications = job.post_type !== 'availability'

  return (
    <article className="space-y-5 p-4 md:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{tOptions(`postTypes.${job.post_type}`)}</Badge>
            {job.genres?.slice(0, 2).map((genre, index) => (
              <span key={`${genre}-${index}`} className="text-xs text-muted-foreground">
                {genre}
              </span>
            ))}
            {(job.genres?.length ?? 0) > 2 && (
              <span className="text-xs text-muted-foreground">+{job.genres!.length - 2}</span>
            )}
          </div>
          <h2 className="mt-2 text-xl font-semibold">{job.title}</h2>
          {job.brief_description && (
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{job.brief_description}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant={STATUS_VARIANTS[job.status]}>{t(`status.${job.status}`)}</Badge>
          {job.recruitment_type && (
            <Badge variant="secondary">{tOptions(`employment.${job.recruitment_type}`)}</Badge>
          )}
        </div>
      </div>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <JobFact
          label={t('facts.posted')}
          value={formatMyJobDate(job.published_at ?? job.created_at, locale)}
        />
        <JobFact
          label={t('facts.compensation')}
          value={compensation ?? t('facts.negotiable')}
          detail={job.payment_type ? tOptions(`payment.${job.payment_type}`) : undefined}
        />
        <JobFact
          label={acceptsApplications ? t('facts.applications') : t('facts.responseMode')}
          value={
            acceptsApplications
              ? t('applicationCount', { count: applicationCount })
              : t('facts.contactOnly')
          }
        />
        <JobFact
          label={t('facts.deadline')}
          value={formatMyJobDate(job.submission_deadline, locale)}
        />
      </dl>

      <div className="flex flex-wrap gap-2 border-t border-border/60 pt-4">
        {job.status !== 'draft' && acceptsApplications && (
          <Button variant="ghost" asChild>
            <Link href={`/jobs/${job.id}`}>
              <Eye className="mr-2 h-4 w-4" />
              {t('actions.viewDetails')}
            </Link>
          </Button>
        )}
        {job.status !== 'draft' && (
          <Button variant="outline" asChild>
            <Link href={`/jobs/${job.id}/applications`}>
              <Users className="mr-2 h-4 w-4" />
              {t('actions.viewApplicants')}
            </Link>
          </Button>
        )}
        {job.status !== 'closed' && (
          <Button variant="outline" asChild>
            <Link href={`/jobs/${job.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" />
              {t('actions.editJob')}
            </Link>
          </Button>
        )}
        {job.status === 'published' && (
          <Button variant="secondary" onClick={() => onShare(job)}>
            <ExternalLink className="mr-2 h-4 w-4" />
            {t('actions.share')}
          </Button>
        )}
        {lifecycleActions.map((action) => (
          <LifecycleButton key={action} action={action} job={job} onAction={onAction} />
        ))}
      </div>
    </article>
  )
}

function JobFact({ detail, label, value }: { detail?: string; label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium">{value}</dd>
      {detail && <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p>}
    </div>
  )
}

function LifecycleButton({
  action,
  job,
  onAction,
}: {
  action: JobLifecycleAction
  job: JobPost
  onAction: (job: JobPost, action: JobLifecycleAction) => void
}) {
  const t = useTranslations('MyPosts.actions')
  const Icon = action === 'publish' ? Rocket : action === 'close' ? Archive : Trash2

  return (
    <Button
      variant={action === 'delete' ? 'destructive' : action === 'publish' ? 'default' : 'outline'}
      onClick={() => onAction(job, action)}
    >
      <Icon className="mr-2 h-4 w-4" />
      {t(action)}
    </Button>
  )
}

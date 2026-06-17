'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  FileText,
  Loader2,
  MessageCircle,
  Send,
  Share2,
  Users,
} from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import ApplicationDialog from '@/components/jobs/ApplicationDialog'
import JobMessageDialog from '@/components/jobs/JobMessageDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useSavedJobs } from '@/hooks/useSavedJobs'
import { buildLoginHref } from '@/lib/authRedirect'
import {
  getJobApplicationCount,
  getJobInteractionState,
  loadAllMySubmissions,
} from '@/lib/jobInteractionHelpers'
import { jobService } from '@/services/jobService'
import { useAuthStore } from '@/stores/authStore'
import type { JobPost, MySubmissionItem, SubmissionResponse } from '@/types/job'

interface JobInteractionsProps {
  job: JobPost
}

export default function JobInteractions({ job }: JobInteractionsProps) {
  const t = useTranslations('JobDetail')
  const tCommon = useTranslations('Common')
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [applicationOpen, setApplicationOpen] = useState(false)
  const [messageOpen, setMessageOpen] = useState(false)
  const [submission, setSubmission] = useState<MySubmissionItem | null>(null)
  const [checkingSubmission, setCheckingSubmission] = useState(false)

  const { isJobSaved, toggleSave } = useSavedJobs()
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isInitialized = useAuthStore((state) => state.isInitialized)
  const user = useAuthStore((state) => state.user)
  const isSaved = isJobSaved(job.id)
  const currentPath = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`
  const interaction = useMemo(
    () => getJobInteractionState(job, user?.id, submission),
    [job, submission, user?.id],
  )

  const requireAuth = useCallback(() => {
    if (!isInitialized) return false
    if (isAuthenticated) return true
    router.push(buildLoginHref(currentPath))
    return false
  }, [currentPath, isAuthenticated, isInitialized, router])

  const loadSubmission = useCallback(async () => {
    if (
      !isInitialized ||
      !isAuthenticated ||
      interaction.isOwner ||
      job.post_type === 'availability' ||
      job.viewer_has_applied !== undefined
    ) {
      return
    }

    setCheckingSubmission(true)
    try {
      const submissions = await loadAllMySubmissions(jobService.getMySubmissions)
      setSubmission(submissions.find((item) => item.job?.id === job.id) ?? null)
    } catch {
      // Eligibility is still enforced by the submission endpoint.
    } finally {
      setCheckingSubmission(false)
    }
  }, [
    interaction.isOwner,
    isAuthenticated,
    isInitialized,
    job.id,
    job.post_type,
    job.viewer_has_applied,
  ])

  useEffect(() => {
    void loadSubmission()
  }, [loadSubmission])

  const openApplication = () => {
    if (!requireAuth() || !interaction.canApply) return
    setApplicationOpen(true)
  }

  const openMessage = () => {
    if (!requireAuth() || !interaction.canContact) return
    setMessageOpen(true)
  }

  const shareJob = async () => {
    try {
      const shareData = {
        title: job.title,
        text: job.brief_description || job.description,
        url: window.location.href,
      }
      if (navigator.share) await navigator.share(shareData)
      else await navigator.clipboard.writeText(shareData.url)
      toast.success(t('shareSuccess'))
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      toast.error(t('shareError'))
    }
  }

  const reasonText = interaction.reason ? t(`interactionReasons.${interaction.reason}`) : null
  const applicationStatus = job.viewer_submission_status ?? submission?.status ?? null

  return (
    <>
      <div className="lg:col-span-1">
        <Card className="border-border/50 bg-card/95 shadow-sm lg:sticky lg:top-24">
          <CardContent className="space-y-4 p-6">
            <PrimaryJobAction
              checking={checkingSubmission}
              interaction={interaction}
              jobId={job.id}
              onApply={openApplication}
              onContact={openMessage}
              t={t}
            />

            {reasonText && interaction.primaryAction === 'unavailable' && (
              <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                {reasonText}
              </p>
            )}

            {applicationStatus && (
              <div className="flex items-center justify-between gap-3 rounded-md border p-3">
                <span className="text-sm font-medium">{t('applicationStatus')}</span>
                <Badge variant={applicationStatus === 'rejected' ? 'destructive' : 'secondary'}>
                  {t(`status.${applicationStatus}`)}
                </Badge>
              </div>
            )}

            <div className="flex gap-2">
              {interaction.canSave && (
                <Button variant="outline" className="flex-1" onClick={() => toggleSave(job.id)}>
                  {isSaved ? (
                    <BookmarkCheck className="mr-2 h-4 w-4 fill-primary text-primary" />
                  ) : (
                    <Bookmark className="mr-2 h-4 w-4" />
                  )}
                  {isSaved ? t('saved') : t('save')}
                </Button>
              )}
              <Button variant="outline" className="flex-1" onClick={shareJob}>
                <Share2 className="mr-2 h-4 w-4" />
                {t('share')}
              </Button>
            </div>

            {interaction.canContact && interaction.primaryAction !== 'contact' && (
              <Button variant="secondary" className="w-full" onClick={openMessage}>
                <MessageCircle className="mr-2 h-4 w-4" />
                {t('message')}
              </Button>
            )}

            <Separator />
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium">{t('statusBadge')}</span>
              <Badge variant={job.status === 'published' ? 'default' : 'secondary'}>
                {t(`status.${job.status}`)}
              </Badge>
            </div>

            {interaction.showApplicationCount && (
              <>
                <Separator />
                <div>
                  <p className="text-sm font-medium">{t('totalApplications')}</p>
                  <p className="mt-1 text-2xl font-bold">{getJobApplicationCount(job)}</p>
                </div>
              </>
            )}

            <Separator />
            <p className="text-sm text-muted-foreground">
              {t('postedOn', {
                date: new Date(job.created_at).toLocaleDateString(tCommon('locale'), {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                }),
              })}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-3 shadow-lg backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-lg gap-2">
          <PrimaryJobAction
            compact
            checking={checkingSubmission}
            interaction={interaction}
            jobId={job.id}
            onApply={openApplication}
            onContact={openMessage}
            t={t}
          />
          <Button variant="outline" className="h-12 flex-1" onClick={shareJob}>
            <Share2 className="mr-2 h-4 w-4" />
            {t('share')}
          </Button>
        </div>
      </div>

      <ApplicationDialog
        open={applicationOpen}
        onOpenChange={setApplicationOpen}
        jobId={job.id}
        jobTitle={job.title}
        companyName={job.creator_display_name || tCommon('unknown')}
        onSubmitted={(created: SubmissionResponse) => {
          setSubmission({
            id: created.id,
            demo_file: created.demo_file,
            status: created.status as MySubmissionItem['status'],
            can_withdraw: created.can_withdraw,
            created_at: created.created_at,
            updated_at: created.updated_at,
            job: {
              id: job.id,
              title: job.title,
              creator_id: job.creator_id,
              creator_role: job.creator_role,
              post_type: job.post_type,
              status: job.status,
            },
          })
        }}
      />

      <JobMessageDialog open={messageOpen} onOpenChange={setMessageOpen} job={job} />
    </>
  )
}

function PrimaryJobAction({
  checking,
  compact = false,
  interaction,
  jobId,
  onApply,
  onContact,
  t,
}: {
  checking: boolean
  compact?: boolean
  interaction: ReturnType<typeof getJobInteractionState>
  jobId: string
  onApply: () => void
  onContact: () => void
  t: ReturnType<typeof useTranslations>
}) {
  const className = compact ? 'h-12 flex-1' : 'hidden w-full sm:flex'

  if (checking) {
    return (
      <Button className={className} disabled>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        {t('checkingApplication')}
      </Button>
    )
  }

  if (interaction.primaryAction === 'manage') {
    return (
      <div className={compact ? 'flex flex-1 gap-2' : 'hidden space-y-2 sm:block'}>
        <Button className={compact ? 'h-12 flex-1' : 'w-full'} asChild>
          <Link href={`/jobs/${jobId}/edit`}>
            <BriefcaseBusiness className="mr-2 h-4 w-4" />
            {t('manageJob')}
          </Link>
        </Button>
        {!compact && (
          <Button variant="outline" className="w-full" asChild>
            <Link href={`/jobs/${jobId}/applications`}>
              <Users className="mr-2 h-4 w-4" />
              {t('viewApplicants')}
            </Link>
          </Button>
        )}
      </div>
    )
  }

  if (interaction.primaryAction === 'contact') {
    return (
      <Button className={className} onClick={onContact}>
        <MessageCircle className="mr-2 h-4 w-4" />
        {t('contactTalent')}
      </Button>
    )
  }

  if (interaction.primaryAction === 'view_application') {
    return (
      <Button variant="outline" className={className} asChild>
        <Link href="/jobs/my-applications">
          <FileText className="mr-2 h-4 w-4" />
          {t('viewApplication')}
        </Link>
      </Button>
    )
  }

  return (
    <Button className={className} onClick={onApply} disabled={!interaction.canApply}>
      <Send className="mr-2 h-4 w-4" />
      {interaction.canApply ? t('applyNow') : t('applicationsUnavailable')}
    </Button>
  )
}

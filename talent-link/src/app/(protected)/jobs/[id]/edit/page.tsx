'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { AlertTriangle, Eye } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { JobEditorForm } from '../../_components/JobEditorForm'
import { JobEditorPageLayout } from '../../_components/JobEditorPageLayout'
import { useJobEditorForm } from '../../_hooks/useJobEditorForm'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  parseJobEditorSubmitAction,
  toJobEditorPayload,
  type JobEditorValidationError,
} from '@/lib/jobEditor'
import { jobService } from '@/services/jobService'
import { userService } from '@/services/userService'
import type { JobPost } from '@/types/job'
import type { Genre } from '@/types/user'

export default function JobEditPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const t = useTranslations('PostJob')
  const tCommon = useTranslations('Common')
  const controller = useJobEditorForm()
  const { hydrateJob } = controller
  const jobId = params.id

  const [job, setJob] = useState<JobPost | null>(null)
  const [genres, setGenres] = useState<Genre[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingGenres, setLoadingGenres] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true

    const loadEditor = async () => {
      if (!jobId) {
        setError(t('edit.invalidId'))
        setLoading(false)
        return
      }

      try {
        const [jobResult, genreResult] = await Promise.allSettled([
          jobService.getJobById(jobId),
          userService.getGenres(),
        ])
        if (!active) return

        if (jobResult.status === 'rejected') throw jobResult.reason

        const jobResponse = jobResult.value
        setJob(jobResponse)
        hydrateJob(jobResponse)

        if (genreResult.status === 'fulfilled') {
          setGenres(genreResult.value)
        } else {
          toast.error(t('messages.loadGenresError'))
        }
      } catch (loadError) {
        if (!active) return
        const message = loadError instanceof Error ? loadError.message : t('edit.loadError')
        setError(message)
        toast.error(message)
      } finally {
        if (active) {
          setLoading(false)
          setLoadingGenres(false)
        }
      }
    }

    void loadEditor()
    return () => {
      active = false
    }
  }, [hydrateJob, jobId, t])

  const isClosed = job?.status === 'closed'
  const applicationCount = job?.total_submissions ?? job?.applications_count ?? 0

  const showValidationError = (validationError: JobEditorValidationError) => {
    toast.error(t(`messages.validation.${validationError}`))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const action = parseJobEditorSubmitAction(
      (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value'),
    )
    if (isClosed) {
      toast.error(t('edit.closedError'))
      return
    }
    if (!job) {
      toast.error(t('edit.loadError'))
      return
    }
    if (controller.validationError) {
      controller.revealValidationErrors()
      showValidationError(controller.validationError)
      const firstField = controller.validationIssues[0]?.fieldId
      requestAnimationFrame(() => document.getElementById(firstField)?.focus())
      return
    }

    setSubmitting(true)
    try {
      await jobService.updateJob(jobId, toJobEditorPayload(controller.values))
      if (job.status === 'draft' && action === 'publish') {
        await jobService.publishJob(jobId)
      }
      controller.markClean()
      toast.success(
        job.status === 'draft' && action === 'save_draft'
          ? t('messages.draftSuccess')
          : t('edit.success'),
      )
      router.push(
        job.status === 'draft' && action === 'save_draft' ? '/jobs/my-posts' : `/jobs/${jobId}`,
      )
    } catch (updateError) {
      toast.error(updateError instanceof Error ? updateError.message : t('edit.updateError'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-[1320px] space-y-6 px-4 py-24 md:px-6">
        <Skeleton className="h-12 w-64" />
        <Skeleton className="h-[520px] w-full" />
      </div>
    )
  }

  if (error || !job) {
    return (
      <div className="mx-auto min-h-screen w-full max-w-[1320px] px-4 py-24 md:px-6">
        <Card>
          <CardContent className="p-10 text-center">
            <h1 className="mb-3 text-2xl font-bold">{t('edit.notFoundTitle')}</h1>
            <p className="mb-6 text-muted-foreground">{error ?? t('edit.notFoundDescription')}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="outline" asChild>
                <Link href="/jobs/my-posts">{t('viewMyPosts')}</Link>
              </Button>
              <Button asChild>
                <Link href="/jobs">{t('edit.browseJobs')}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <JobEditorPageLayout
      title={t('edit.title')}
      subtitle={t('edit.subtitle')}
      backHref="/jobs/my-posts"
      backLabel={tCommon('back')}
      action={
        job.status !== 'draft' ? (
          <Button variant="outline" size="lg" asChild>
            <Link href={`/jobs/${jobId}`}>
              <Eye className="mr-2 h-4 w-4" />
              {t('edit.viewJob')}
            </Link>
          </Button>
        ) : undefined
      }
    >
      <div className="space-y-6">
        {isClosed && (
          <Alert className="border-amber-500/50 bg-amber-500/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>{t('edit.closedTitle')}</AlertTitle>
            <AlertDescription>{t('edit.closedDescription')}</AlertDescription>
          </Alert>
        )}

        {applicationCount > 0 && !isClosed && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>{t('edit.applicationsTitle')}</AlertTitle>
            <AlertDescription>
              {t('edit.applicationsDescription', { count: applicationCount })}
            </AlertDescription>
          </Alert>
        )}

        <JobEditorForm
          cancelHref={job.status === 'draft' ? '/jobs/my-posts' : `/jobs/${jobId}`}
          controller={controller}
          disabled={isClosed}
          genres={genres}
          loadingGenres={loadingGenres}
          mode="edit"
          status={job.status}
          submitting={submitting}
          onSubmit={handleSubmit}
        />
      </div>
    </JobEditorPageLayout>
  )
}

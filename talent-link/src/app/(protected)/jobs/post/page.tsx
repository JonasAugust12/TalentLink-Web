'use client'

import { useEffect, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { BriefcaseBusiness } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { toJobEditorPayload, type JobEditorValidationError } from '@/lib/jobEditor'
import { jobService } from '@/services/jobService'
import { userService } from '@/services/userService'
import type { Genre } from '@/types/user'

import { JobEditorForm } from '../_components/JobEditorForm'
import { JobEditorPageLayout } from '../_components/JobEditorPageLayout'
import { useJobEditorForm } from '../_hooks/useJobEditorForm'

export default function JobPostPage() {
  const router = useRouter()
  const t = useTranslations('PostJob')
  const tCommon = useTranslations('Common')
  const controller = useJobEditorForm()
  const [genres, setGenres] = useState<Genre[]>([])
  const [loadingGenres, setLoadingGenres] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true

    const loadGenres = async () => {
      try {
        const response = await userService.getGenres()
        if (active) setGenres(response)
      } catch {
        if (active) toast.error(t('messages.loadGenresError'))
      } finally {
        if (active) setLoadingGenres(false)
      }
    }

    void loadGenres()
    return () => {
      active = false
    }
  }, [t])

  const showValidationError = (error: JobEditorValidationError) => {
    toast.error(t(`messages.validation.${error}`))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (controller.validationError) {
      showValidationError(controller.validationError)
      return
    }

    setSubmitting(true)
    try {
      await jobService.createJob(toJobEditorPayload(controller.values))
      toast.success(t('messages.success'))
      router.push('/jobs/my-posts')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('messages.createError'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <JobEditorPageLayout
      title={t('title')}
      subtitle={t('subtitle')}
      backHref="/jobs/my-posts"
      backLabel={tCommon('back')}
      action={
        <Button variant="outline" size="lg" asChild>
          <Link href="/jobs/my-posts">
            <BriefcaseBusiness className="mr-2 h-4 w-4" />
            {t('viewMyPosts')}
          </Link>
        </Button>
      }
    >
      <JobEditorForm
        cancelHref="/jobs/my-posts"
        controller={controller}
        genres={genres}
        loadingGenres={loadingGenres}
        mode="create"
        submitting={submitting}
        onSubmit={handleSubmit}
      />
    </JobEditorPageLayout>
  )
}

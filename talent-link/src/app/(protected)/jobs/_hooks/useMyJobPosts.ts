'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import {
  canDeleteJobPost,
  filterMyJobPosts,
  replaceJobById,
  type JobLifecycleAction,
  type MyJobStatusFilter,
} from '@/lib/myJobPosts'
import { jobService } from '@/services/jobService'
import type { JobPost } from '@/types/job'

export function useMyJobPosts() {
  const t = useTranslations('MyPosts')
  const [jobs, setJobs] = useState<JobPost[]>([])
  const [statusFilter, setStatusFilter] = useState<MyJobStatusFilter>('all')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedJob, setSelectedJob] = useState<JobPost | null>(null)
  const [selectedAction, setSelectedAction] = useState<JobLifecycleAction | null>(null)
  const [actionOpen, setActionOpen] = useState(false)
  const [processing, setProcessing] = useState(false)

  const loadJobs = useCallback(
    async (refresh = false) => {
      if (refresh) setRefreshing(true)
      setError(null)
      try {
        const firstPage = await jobService.getMyJobs(1, 50)
        const remainingPages = await Promise.all(
          Array.from({ length: Math.max(firstPage.pagination.total_pages - 1, 0) }, (_, index) =>
            jobService.getMyJobs(index + 2, 50),
          ),
        )
        setJobs([...firstPage.posts, ...remainingPages.flatMap((response) => response.posts)])
      } catch {
        setError(t('errors.load'))
        toast.error(t('errors.loadToast'))
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [t],
  )

  useEffect(() => {
    void loadJobs()
  }, [loadJobs])

  const startAction = useCallback((job: JobPost, action: JobLifecycleAction) => {
    setSelectedJob(job)
    setSelectedAction(action)
    setActionOpen(true)
  }, [])

  const setActionDialogOpen = useCallback((open: boolean) => {
    setActionOpen(open)
    if (!open) {
      setSelectedJob(null)
      setSelectedAction(null)
    }
  }, [])

  const confirmAction = useCallback(async () => {
    if (!selectedJob || !selectedAction) return
    setProcessing(true)
    try {
      if (selectedAction === 'delete') {
        if (!canDeleteJobPost(selectedJob)) {
          toast.error(t('lifecycle.delete.blocked'))
          setActionDialogOpen(false)
          return
        }
        await jobService.deleteJob(selectedJob.id)
        setJobs((current) => current.filter((job) => job.id !== selectedJob.id))
      } else {
        const updatedJob =
          selectedAction === 'publish'
            ? await jobService.publishJob(selectedJob.id)
            : await jobService.closeJob(selectedJob.id)
        setJobs((current) => replaceJobById(current, updatedJob))
      }
      toast.success(t(`lifecycle.${selectedAction}.success`))
      setActionDialogOpen(false)
    } catch {
      toast.error(t(`lifecycle.${selectedAction}.error`))
    } finally {
      setProcessing(false)
    }
  }, [selectedAction, selectedJob, setActionDialogOpen, t])

  const shareJob = useCallback(
    async (job: JobPost) => {
      try {
        await navigator.clipboard.writeText(`${window.location.origin}/jobs/${job.id}`)
        toast.success(t('share.success'))
      } catch {
        toast.error(t('share.error'))
      }
    },
    [t],
  )

  const filteredJobs = useMemo(() => filterMyJobPosts(jobs, statusFilter), [jobs, statusFilter])

  return {
    actionOpen,
    confirmAction,
    error,
    filteredJobs,
    loading,
    processing,
    refresh: () => loadJobs(true),
    refreshing,
    selectedAction,
    selectedJob,
    setActionDialogOpen,
    setStatusFilter,
    shareJob,
    startAction,
    statusFilter,
  }
}

export type MyJobPostsController = ReturnType<typeof useMyJobPosts>

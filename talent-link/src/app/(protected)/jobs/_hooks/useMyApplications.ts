'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import {
  filterApplications,
  getMyApplicationStats,
  type ApplicationStatusFilter,
} from '@/lib/jobApplications'
import { jobService } from '@/services/jobService'
import type { MySubmissionItem, SubmissionDetailResponse } from '@/types/job'

export function useMyApplications() {
  const t = useTranslations('MyApplications')
  const [submissions, setSubmissions] = useState<MySubmissionItem[]>([])
  const [statusFilter, setStatusFilter] = useState<ApplicationStatusFilter>('all')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detail, setDetail] = useState<SubmissionDetailResponse | null>(null)

  const loadSubmissions = useCallback(
    async (refresh = false) => {
      if (refresh) setRefreshing(true)
      setError(null)
      try {
        const response = await jobService.getMySubmissions()
        setSubmissions(response.submissions)
      } catch {
        setError(t('error.loadFailed'))
        toast.error(t('error.toast'))
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [t],
  )

  useEffect(() => {
    void loadSubmissions()
  }, [loadSubmissions])

  const openDetail = useCallback(
    async (submissionId: string) => {
      setDetailOpen(true)
      setDetailLoading(true)
      setDetail(null)
      try {
        setDetail(await jobService.getSubmissionById(submissionId))
      } catch {
        toast.error(t('error.detailFailed'))
        setDetailOpen(false)
      } finally {
        setDetailLoading(false)
      }
    },
    [t],
  )

  const setDetailDialogOpen = useCallback((open: boolean) => {
    setDetailOpen(open)
    if (!open) {
      setDetail(null)
      setDetailLoading(false)
    }
  }, [])

  const filteredSubmissions = useMemo(
    () => filterApplications(submissions, statusFilter),
    [statusFilter, submissions],
  )
  const stats = useMemo(() => getMyApplicationStats(submissions), [submissions])

  return {
    detail,
    detailLoading,
    detailOpen,
    error,
    filteredSubmissions,
    loading,
    openDetail,
    refresh: () => loadSubmissions(true),
    refreshing,
    setDetailDialogOpen,
    setStatusFilter,
    stats,
    statusFilter,
  }
}

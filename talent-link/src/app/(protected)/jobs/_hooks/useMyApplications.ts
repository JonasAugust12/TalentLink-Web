'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import {
  filterApplications,
  getAcceptedPosterMessageHref,
  getMyApplicationStats,
  type ApplicationStatusFilter,
} from '@/lib/jobApplications'
import { loadAllMySubmissions } from '@/lib/jobInteractionHelpers'
import { jobService } from '@/services/jobService'
import type { MySubmissionItem, SubmissionDetailResponse } from '@/types/job'

export function useMyApplications() {
  const t = useTranslations('MyApplications')
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [submissions, setSubmissions] = useState<MySubmissionItem[]>([])
  const requestedFilter = searchParams.get('status') as ApplicationStatusFilter | null
  const initialFilter: ApplicationStatusFilter = [
    'all',
    'pending_review',
    'under_review',
    'accepted',
    'rejected',
    'skipped',
    'withdrawn',
  ].includes(requestedFilter ?? '')
    ? (requestedFilter as ApplicationStatusFilter)
    : 'all'
  const [statusFilter, setStatusFilterState] = useState<ApplicationStatusFilter>(initialFilter)
  const [page, setPageState] = useState(Math.max(1, Number(searchParams.get('page')) || 1))
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detail, setDetail] = useState<SubmissionDetailResponse | null>(null)
  const [detailSource, setDetailSource] = useState<MySubmissionItem | null>(null)
  const [withdrawTarget, setWithdrawTarget] = useState<MySubmissionItem | null>(null)
  const [withdrawing, setWithdrawing] = useState(false)

  const loadSubmissions = useCallback(
    async (refresh = false) => {
      if (refresh) setRefreshing(true)
      setError(null)
      try {
        setSubmissions(await loadAllMySubmissions(jobService.getMySubmissions))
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
      setDetailSource(submissions.find((submission) => submission.id === submissionId) ?? null)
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
    [submissions, t],
  )

  const setDetailDialogOpen = useCallback((open: boolean) => {
    setDetailOpen(open)
    if (!open) {
      setDetail(null)
      setDetailSource(null)
      setDetailLoading(false)
    }
  }, [])

  const filteredSubmissions = useMemo(
    () => filterApplications(submissions, statusFilter),
    [statusFilter, submissions],
  )
  const stats = useMemo(() => getMyApplicationStats(submissions), [submissions])
  const pageSize = 10
  const totalPages = Math.max(1, Math.ceil(filteredSubmissions.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const visibleSubmissions = filteredSubmissions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  const updateQuery = useCallback(
    (nextFilter: ApplicationStatusFilter, nextPage: number) => {
      const params = new URLSearchParams(searchParams.toString())
      if (nextFilter === 'all') params.delete('status')
      else params.set('status', nextFilter)
      if (nextPage <= 1) params.delete('page')
      else params.set('page', String(nextPage))
      router.replace(`${pathname}${params.toString() ? `?${params}` : ''}`, { scroll: false })
    },
    [pathname, router, searchParams],
  )

  const setStatusFilter = useCallback(
    (filter: ApplicationStatusFilter) => {
      setStatusFilterState(filter)
      setPageState(1)
      updateQuery(filter, 1)
    },
    [updateQuery],
  )

  const setPage = useCallback(
    (nextPage: number) => {
      const safePage = Math.min(Math.max(nextPage, 1), totalPages)
      setPageState(safePage)
      updateQuery(statusFilter, safePage)
    },
    [statusFilter, totalPages, updateQuery],
  )

  const confirmWithdraw = useCallback(async () => {
    if (!withdrawTarget) return
    setWithdrawing(true)
    try {
      await jobService.withdrawSubmission(withdrawTarget.id)
      setSubmissions((items) =>
        items.map((item) =>
          item.id === withdrawTarget.id
            ? { ...item, status: 'withdrawn', can_withdraw: false }
            : item,
        ),
      )
      setWithdrawTarget(null)
      toast.success(t('withdraw.success'))
    } catch {
      toast.error(t('withdraw.error'))
    } finally {
      setWithdrawing(false)
    }
  }, [t, withdrawTarget])

  return {
    detail,
    detailMessageHref: detailSource ? getAcceptedPosterMessageHref(detailSource) : null,
    detailLoading,
    detailOpen,
    error,
    filteredSubmissions: visibleSubmissions,
    loading,
    openDetail,
    refresh: () => loadSubmissions(true),
    refreshing,
    page: currentPage,
    setPage,
    setDetailDialogOpen,
    setStatusFilter,
    stats,
    statusFilter,
    totalPages,
    totalResults: filteredSubmissions.length,
    withdrawTarget,
    withdrawing,
    requestWithdraw: setWithdrawTarget,
    confirmWithdraw,
    setWithdrawDialogOpen: (open: boolean) => {
      if (!open && !withdrawing) setWithdrawTarget(null)
    },
  }
}

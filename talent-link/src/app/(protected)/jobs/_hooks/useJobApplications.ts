'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import {
  getAcceptedApplicantMessageHref,
  getApplicantIdentity,
  type ApplicationStatusFilter,
} from '@/lib/jobApplications'
import { jobService } from '@/services/jobService'
import { userService } from '@/services/userService'
import type { SubmissionDetailResponse, SubmissionResponse } from '@/types/job'

type ReviewAction = 'accept' | 'reject' | 'skip'

export function useJobApplications(jobId: string) {
  const t = useTranslations('JobApplications')
  const [job, setJob] = useState<{ id: string; title: string } | null>(null)
  const [submissions, setSubmissions] = useState<SubmissionResponse[]>([])
  const [statusFilter, setStatusFilter] = useState<ApplicationStatusFilter>('all')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detail, setDetail] = useState<SubmissionDetailResponse | null>(null)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewAction, setReviewAction] = useState<ReviewAction | null>(null)
  const [reviewNotes, setReviewNotes] = useState('')
  const [selectedSubmission, setSelectedSubmission] = useState<SubmissionResponse | null>(null)
  const [processing, setProcessing] = useState(false)

  const enrichSubmissionIdentity = useCallback(async (submission: SubmissionResponse) => {
    const identity = getApplicantIdentity(submission)
    if (identity.avatarUrl && identity.profileUsername) return submission

    try {
      const detail = await jobService.getSubmissionById(submission.id)
      return {
        ...submission,
        applicant_account: detail.applicant_account ?? submission.applicant_account,
        creator_profile: detail.creator_profile ?? submission.creator_profile,
        creator_avatar: detail.creator_avatar ?? submission.creator_avatar,
        creator_username: detail.creator_username ?? submission.creator_username,
        avatar_url: detail.avatar_url ?? submission.avatar_url,
        username: detail.username ?? submission.username,
      }
    } catch {
      return submission
    }
  }, [])

  useEffect(() => {
    let active = true
    const loadJob = async () => {
      try {
        const response = await jobService.getJobById(jobId)
        if (active) setJob({ id: response.id, title: response.title })
      } catch {
        if (active) toast.error(t('errors.job'))
      }
    }
    if (jobId) void loadJob()
    return () => {
      active = false
    }
  }, [jobId, t])

  const loadSubmissions = useCallback(
    async (refresh = false) => {
      if (!jobId) return
      if (refresh) setRefreshing(true)
      setError(null)
      try {
        const response = await jobService.getJobSubmissions(jobId, {
          page: 1,
          page_size: 50,
          status: statusFilter === 'all' ? undefined : statusFilter,
        })
        setSubmissions(response.submissions)
        void Promise.all(response.submissions.map(enrichSubmissionIdentity)).then((enriched) => {
          setSubmissions((current) =>
            current.map((item) => enriched.find((submission) => submission.id === item.id) ?? item),
          )
        })
      } catch {
        setError(t('errors.list'))
        toast.error(t('errors.listToast'))
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [enrichSubmissionIdentity, jobId, statusFilter, t],
  )

  useEffect(() => {
    setLoading(true)
    void loadSubmissions()
  }, [loadSubmissions])

  const openDetail = useCallback(
    async (submissionId: string) => {
      setDetailOpen(true)
      setDetailLoading(true)
      setDetail(null)
      try {
        const response = await jobService.getSubmissionById(submissionId)
        if (!response.applicant_account && !response.creator_profile?.full_name) {
          try {
            const profile = response.creator_profile?.username
              ? await userService.getUserByUsername(response.creator_profile.username)
              : await userService.getUser(response.creator_id)
            response.applicant_account = profile
          } catch {
            // Submission details remain useful even when profile enrichment is unavailable.
          }
        }
        setDetail(response)
      } catch {
        toast.error(t('errors.detail'))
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

  const startReview = useCallback((submission: SubmissionResponse, action: ReviewAction) => {
    setSelectedSubmission(submission)
    setReviewAction(action)
    setReviewNotes('')
    setReviewOpen(true)
  }, [])

  const setReviewDialogOpen = useCallback((open: boolean) => {
    setReviewOpen(open)
    if (!open) {
      setSelectedSubmission(null)
      setReviewAction(null)
      setReviewNotes('')
    }
  }, [])

  const confirmReview = useCallback(async () => {
    if (!selectedSubmission || !reviewAction) return
    setProcessing(true)
    try {
      await jobService.reviewSubmission(
        selectedSubmission.id,
        reviewAction,
        reviewNotes.trim() || undefined,
      )
      toast.success(t(`review.success.${reviewAction}`))
      setReviewDialogOpen(false)
      await loadSubmissions()
    } catch {
      toast.error(t('errors.review'))
    } finally {
      setProcessing(false)
    }
  }, [loadSubmissions, reviewAction, reviewNotes, selectedSubmission, setReviewDialogOpen, t])

  return {
    confirmReview,
    detail,
    detailMessageHref: detail ? getAcceptedApplicantMessageHref(detail, job?.title) : null,
    detailLoading,
    detailOpen,
    error,
    job,
    loading,
    openDetail,
    processing,
    refresh: () => loadSubmissions(true),
    refreshing,
    reviewAction,
    reviewNotes,
    reviewOpen,
    selectedSubmission,
    setDetailDialogOpen,
    setReviewDialogOpen,
    setReviewNotes,
    setStatusFilter,
    startReview,
    statusFilter,
    submissions,
  }
}

export type JobApplicationsController = ReturnType<typeof useJobApplications>

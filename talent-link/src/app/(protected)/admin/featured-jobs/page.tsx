'use client'

import { useCallback, useEffect, useState } from 'react'
import { AdminJobCard } from '@/components/admin/AdminJobCard'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { SearchJobsDialog } from '@/components/admin/SearchJobsDialog'
import { Briefcase } from 'lucide-react'
import { adminService } from '@/services/adminService'
import type { FeaturedJob } from '@/types/admin'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'
import { getFeaturedJobs, getFeaturedPageOffset, getFeaturedPagination } from '@/lib/adminFeatured'
import { AdminFeaturedGrid } from '../_components/AdminFeaturedGrid'
import { AdminFeaturedHeader } from '../_components/AdminFeaturedHeader'
import { AdminFeaturedPagination } from '../_components/AdminFeaturedPagination'
import { AdminFeaturedStats } from '../_components/AdminFeaturedStats'

export default function FeaturedJobsPage() {
  const t = useTranslations('Admin.featuredJobsPage')
  const tCommon = useTranslations('Common')
  const [jobs, setJobs] = useState<FeaturedJob[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [searchDialogOpen, setSearchDialogOpen] = useState(false)
  const [pagination, setPagination] = useState({
    total: 0,
    limit: 20,
    offset: 0,
  })
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean
    jobId: string
    isFeatured: boolean
    jobTitle: string
  }>({
    open: false,
    jobId: '',
    isFeatured: false,
    jobTitle: '',
  })

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    try {
      const response = await adminService.listFeaturedJobs({
        limit: pagination.limit,
        offset: pagination.offset,
      })
      const featured = getFeaturedJobs(response)
      setJobs(featured.jobs)
      setPagination((prev) => ({
        ...prev,
        total: featured.total,
      }))
    } catch (error) {
      console.error('Failed to fetch featured jobs:', error)
      toast.error(t('errorLoad'))
    } finally {
      setLoading(false)
    }
  }, [pagination.limit, pagination.offset, t])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  const handleFeatureToggle = (jobId: string, isFeatured: boolean) => {
    const job = jobs.find((j) => j.id === jobId)
    setConfirmDialog({
      open: true,
      jobId,
      isFeatured,
      jobTitle: job?.title || 'this job',
    })
  }

  const handleConfirmToggle = async () => {
    const { jobId, isFeatured } = confirmDialog
    setActionLoading(jobId)
    setConfirmDialog({ ...confirmDialog, open: false })

    try {
      if (isFeatured) {
        await adminService.unfeatureJob(jobId)
        toast.success(t('successUnfeatured'))
      } else {
        await adminService.featureJob(jobId)
        toast.success(t('successFeatured'))
      }
      await fetchJobs()
    } catch (error) {
      console.error('Failed to toggle feature status:', error)
      toast.error(t('errorUpdate'))
    } finally {
      setActionLoading(null)
    }
  }

  const { currentPage, totalPages } = getFeaturedPagination(
    pagination.total,
    pagination.limit,
    pagination.offset,
  )

  const goToPage = (page: number) => {
    setPagination((prev) => ({
      ...prev,
      offset: getFeaturedPageOffset(page, prev.limit),
    }))
  }

  return (
    <div>
      <AdminFeaturedHeader
        actionLabel={t('addFeaturedJob')}
        description={t('manageDescription')}
        onAction={() => setSearchDialogOpen(true)}
        title={t('title')}
      />

      <AdminFeaturedStats
        countLabel={t('featuredJobsCount')}
        currentPage={currentPage}
        loading={loading}
        loadingLabel={tCommon('loading')}
        ofLabel={t('of')}
        pageLabel={t('page')}
        total={pagination.total}
        totalPages={totalPages}
      />

      <AdminFeaturedGrid
        columnsClassName="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        emptyIcon={Briefcase}
        emptyText={t('noFeaturedJobs')}
        items={jobs}
        loading={loading}
        renderItem={(job) => (
          <AdminJobCard
            job={job}
            onFeatureToggle={handleFeatureToggle}
            isLoading={actionLoading === job.id}
          />
        )}
        skeletonCount={6}
      />

      {!loading && (
        <AdminFeaturedPagination
          currentPage={currentPage}
          nextLabel={tCommon('next')}
          onPageChange={goToPage}
          previousLabel={tCommon('previous')}
          totalPages={totalPages}
        />
      )}

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog({ ...confirmDialog, open })}
        title={confirmDialog.isFeatured ? t('unfeatureJob') : t('featureJob')}
        description={
          confirmDialog.isFeatured
            ? t('unfeatureConfirm', { title: confirmDialog.jobTitle })
            : t('featureConfirm', { title: confirmDialog.jobTitle })
        }
        confirmText={confirmDialog.isFeatured ? t('unfeatureAction') : t('featureAction')}
        onConfirm={handleConfirmToggle}
        variant={confirmDialog.isFeatured ? 'destructive' : 'default'}
      />

      {/* Search Dialog */}
      <SearchJobsDialog
        open={searchDialogOpen}
        onOpenChange={setSearchDialogOpen}
        onJobFeatured={() => {
          fetchJobs()
          setSearchDialogOpen(false)
        }}
      />
    </div>
  )
}

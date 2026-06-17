'use client'

import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'

import { ApplicationDetailDialog } from '../../_components/ApplicationDetailDialog'
import { ApplicationsPageLayout } from '../../_components/ApplicationsPageLayout'
import { useJobApplications } from '../../_hooks/useJobApplications'
import { ApplicationReviewDialog } from './_components/ApplicationReviewDialog'
import { JobApplicationsList } from './_components/JobApplicationsList'

export default function JobApplicationsPage() {
  const params = useParams<{ id: string }>()
  const t = useTranslations('JobApplications')
  const tCommon = useTranslations('Common')
  const applications = useJobApplications(params.id)

  return (
    <ApplicationsPageLayout
      title={applications.job?.title ?? t('title')}
      subtitle={t('subtitle')}
      backHref="/jobs/my-posts"
      backLabel={tCommon('back')}
      refreshLabel={t('refresh')}
      refreshingLabel={t('refreshing')}
      refreshing={applications.refreshing}
      viewJobHref={applications.job ? `/jobs/${applications.job.id}` : undefined}
      viewJobLabel={t('viewJob')}
      onRefresh={applications.refresh}
    >
      <JobApplicationsList
        error={applications.error}
        filter={applications.statusFilter}
        loading={applications.loading}
        jobTitle={applications.job?.title}
        processing={applications.processing}
        submissions={applications.submissions}
        onFilterChange={applications.setStatusFilter}
        onOpenDetail={applications.openDetail}
        onRetry={applications.refresh}
        onReview={applications.startReview}
      />

      <ApplicationDetailDialog
        loading={applications.detailLoading}
        open={applications.detailOpen}
        messageHref={applications.detailMessageHref}
        submission={applications.detail}
        onOpenChange={applications.setDetailDialogOpen}
      />

      <ApplicationReviewDialog
        action={applications.reviewAction}
        notes={applications.reviewNotes}
        open={applications.reviewOpen}
        processing={applications.processing}
        onConfirm={applications.confirmReview}
        onNotesChange={applications.setReviewNotes}
        onOpenChange={applications.setReviewDialogOpen}
      />
    </ApplicationsPageLayout>
  )
}

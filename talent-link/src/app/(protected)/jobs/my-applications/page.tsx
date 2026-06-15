'use client'

import { useTranslations } from 'next-intl'

import { ApplicationDetailDialog } from '../_components/ApplicationDetailDialog'
import { ApplicationsPageLayout } from '../_components/ApplicationsPageLayout'
import { useMyApplications } from '../_hooks/useMyApplications'
import { MyApplicationsList } from './_components/MyApplicationsList'
import { MyApplicationStats } from './_components/MyApplicationStats'

export default function MyApplicationsPage() {
  const t = useTranslations('MyApplications')
  const tCommon = useTranslations('Common')
  const applications = useMyApplications()

  return (
    <ApplicationsPageLayout
      title={t('title')}
      subtitle={t('subtitle')}
      backHref="/jobs"
      backLabel={tCommon('back')}
      refreshLabel={t('refresh')}
      refreshingLabel={t('refreshing')}
      refreshing={applications.refreshing}
      onRefresh={applications.refresh}
    >
      <div className="space-y-6">
        <MyApplicationStats stats={applications.stats} />
        <MyApplicationsList
          error={applications.error}
          filter={applications.statusFilter}
          loading={applications.loading}
          submissions={applications.filteredSubmissions}
          onFilterChange={applications.setStatusFilter}
          onOpenDetail={applications.openDetail}
          onRetry={applications.refresh}
        />
      </div>

      <ApplicationDetailDialog
        applicantView
        loading={applications.detailLoading}
        open={applications.detailOpen}
        submission={applications.detail}
        onOpenChange={applications.setDetailDialogOpen}
      />
    </ApplicationsPageLayout>
  )
}

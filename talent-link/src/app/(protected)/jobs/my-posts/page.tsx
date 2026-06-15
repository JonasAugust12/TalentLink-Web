'use client'

import { MyJobPostLifecycleDialog } from './_components/MyJobPostLifecycleDialog'
import { MyJobPostsList } from './_components/MyJobPostsList'
import { MyJobPostsPageLayout } from './_components/MyJobPostsPageLayout'
import { useMyJobPosts } from '../_hooks/useMyJobPosts'

export default function MyJobPostsPage() {
  const posts = useMyJobPosts()

  return (
    <MyJobPostsPageLayout refreshing={posts.refreshing} onRefresh={posts.refresh}>
      <MyJobPostsList
        error={posts.error}
        filter={posts.statusFilter}
        jobs={posts.filteredJobs}
        loading={posts.loading}
        onAction={posts.startAction}
        onFilterChange={posts.setStatusFilter}
        onRetry={posts.refresh}
        onShare={posts.shareJob}
      />

      <MyJobPostLifecycleDialog
        action={posts.selectedAction}
        jobTitle={posts.selectedJob?.title}
        open={posts.actionOpen}
        processing={posts.processing}
        onConfirm={posts.confirmAction}
        onOpenChange={posts.setActionDialogOpen}
      />
    </MyJobPostsPageLayout>
  )
}

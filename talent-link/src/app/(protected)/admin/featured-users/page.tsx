'use client'

import { useCallback, useEffect, useState } from 'react'
import { AdminUserCard } from '@/components/admin/AdminUserCard'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { SearchUsersDialog } from '@/components/admin/SearchUsersDialog'
import { AdminMediaUploadDialog } from '@/components/admin/AdminMediaUploadDialog'
import { Users as UsersIcon } from 'lucide-react'
import { adminService } from '@/services/adminService'
import type { FeaturedUser } from '@/types/admin'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'
import { getFeaturedPageOffset, getFeaturedPagination, getFeaturedUsers } from '@/lib/adminFeatured'
import { AdminFeaturedGrid } from '../_components/AdminFeaturedGrid'
import { AdminFeaturedHeader } from '../_components/AdminFeaturedHeader'
import { AdminFeaturedPagination } from '../_components/AdminFeaturedPagination'
import { AdminFeaturedStats } from '../_components/AdminFeaturedStats'

export default function FeaturedUsersPage() {
  const t = useTranslations('Admin.featuredUsersPage')
  const tCommon = useTranslations('Common')
  const [users, setUsers] = useState<FeaturedUser[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [searchDialogOpen, setSearchDialogOpen] = useState(false)
  const [mediaDialogOpen, setMediaDialogOpen] = useState(false)
  const [mediaDialogUser, setMediaDialogUser] = useState<FeaturedUser | null>(null)
  const [pagination, setPagination] = useState({
    total: 0,
    limit: 20,
    offset: 0,
  })
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean
    userId: string
    isFeatured: boolean
    userName: string
  }>({
    open: false,
    userId: '',
    isFeatured: false,
    userName: '',
  })

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    try {
      const response = await adminService.listFeaturedUsers({
        limit: pagination.limit,
        offset: pagination.offset,
      })
      const featured = getFeaturedUsers(response)
      setUsers(featured.users)
      setPagination((prev) => ({
        ...prev,
        total: featured.total,
      }))
    } catch (error) {
      console.error('Failed to fetch featured users:', error)
      toast.error(t('errorLoad'))
    } finally {
      setLoading(false)
    }
  }, [pagination.limit, pagination.offset, t])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleFeatureToggle = (userId: string, isFeatured: boolean) => {
    const user = users.find((u) => u.id === userId)
    setConfirmDialog({
      open: true,
      userId,
      isFeatured,
      userName: user?.display_name || 'this user',
    })
  }

  const handleConfirmToggle = async () => {
    const { userId, isFeatured } = confirmDialog
    setActionLoading(userId)
    setConfirmDialog({ ...confirmDialog, open: false })

    try {
      if (isFeatured) {
        await adminService.unfeatureUser(userId)
        toast.success(t('successUnfeatured'))
      } else {
        await adminService.featureUser(userId)
        toast.success(t('successFeatured'))
      }
      await fetchUsers()
    } catch (error) {
      console.error('Failed to toggle feature status:', error)
      toast.error(t('errorUpdate'))
    } finally {
      setActionLoading(null)
    }
  }

  const handleManageMedia = (user: FeaturedUser) => {
    setMediaDialogUser(user)
    setMediaDialogOpen(true)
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
        actionLabel={t('addFeaturedUser')}
        description={t('manageDescription')}
        onAction={() => setSearchDialogOpen(true)}
        title={t('title')}
      />

      <AdminFeaturedStats
        countLabel={t('featuredUsersCount')}
        currentPage={currentPage}
        loading={loading}
        loadingLabel={tCommon('loading')}
        ofLabel={t('of')}
        pageLabel={t('page')}
        total={pagination.total}
        totalPages={totalPages}
      />

      <AdminFeaturedGrid
        columnsClassName="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        emptyIcon={UsersIcon}
        emptyText={t('noFeaturedUsers')}
        items={users}
        loading={loading}
        renderItem={(user) => (
          <AdminUserCard
            user={user}
            onFeatureToggle={handleFeatureToggle}
            onManageMedia={handleManageMedia}
            isLoading={actionLoading === user.id}
          />
        )}
        skeletonCount={8}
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
        title={confirmDialog.isFeatured ? t('unfeatureUser') : t('featureUser')}
        description={
          confirmDialog.isFeatured
            ? t('unfeatureConfirm', { name: confirmDialog.userName })
            : t('featureConfirm', { name: confirmDialog.userName })
        }
        confirmText={confirmDialog.isFeatured ? t('unfeatureAction') : t('featureAction')}
        onConfirm={handleConfirmToggle}
        variant={confirmDialog.isFeatured ? 'destructive' : 'default'}
      />

      {/* Search Dialog */}
      <SearchUsersDialog
        open={searchDialogOpen}
        onOpenChange={setSearchDialogOpen}
        onUserFeatured={() => {
          fetchUsers()
          setSearchDialogOpen(false)
        }}
      />

      {/* Media Upload Dialog */}
      <AdminMediaUploadDialog
        open={mediaDialogOpen}
        onOpenChange={setMediaDialogOpen}
        user={mediaDialogUser}
        onMediaUpdated={() => fetchUsers()}
      />
    </div>
  )
}

'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { ArrowLeft, XCircle } from 'lucide-react'
import { adminService } from '@/services/adminService'
import type { AdminUser } from '@/types/admin'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import AdminProfileEditor from '@/components/profile/edit/AdminProfileEditor'
import { useAdminUserActions } from '../_hooks/useAdminUserActions'
import { AdminUserAccountInfo } from './_components/AdminUserAccountInfo'
import { AdminUserProfileInfo } from './_components/AdminUserProfileInfo'
import { AdminUserProfileSummary } from './_components/AdminUserProfileSummary'
import { AdminUserSocialLinks } from './_components/AdminUserSocialLinks'

export default function AdminUserDetailPage() {
  const t = useTranslations('Admin.userDetailPage')
  const params = useParams()
  const router = useRouter()
  const username = params.username as string

  const [user, setUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchUser = useCallback(async () => {
    setLoading(true)
    try {
      const response = await adminService.getUser(username)
      setUser(response)
    } catch (error) {
      console.error('Failed to fetch user:', error)
      toast.error(t('errorLoad'))
    } finally {
      setLoading(false)
    }
  }, [username, t])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  const userActions = useAdminUserActions({ onSuccess: fetchUser })

  if (loading) {
    return (
      <div>
        <div className="mb-8">
          <div className="h-8 w-32 rounded bg-card/50 animate-pulse mb-4" />
          <div className="h-10 w-64 rounded bg-card/50 animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 h-96 rounded-xl border border-border/50 bg-card/50 animate-pulse" />
          <div className="lg:col-span-2 h-96 rounded-xl border border-border/50 bg-card/50 animate-pulse" />
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <motion.div
        className="text-center py-16"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <XCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
        <p className="text-muted-foreground text-lg">{t('userNotFound')}</p>
        <Button variant="outline" className="mt-4" onClick={() => router.push('/admin/users')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t('backToUsers')}
        </Button>
      </motion.div>
    )
  }

  return (
    <div>
      {/* Back Button */}
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Button asChild variant="ghost" size="sm" className="gap-2 hover:bg-primary/10">
          <Link href="/admin/users">
            <ArrowLeft className="w-4 h-4" />
            {t('backToUsers')}
          </Link>
        </Button>
      </motion.div>

      {/* Header */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl font-bold bg-linear-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
          {t('title')}
        </h1>
      </motion.div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="overview">
            {t('tabs.overview', { defaultValue: 'Overview' })}
          </TabsTrigger>
          <TabsTrigger value="edit">{t('tabs.edit', { defaultValue: 'Edit Profile' })}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <motion.div
              className="lg:col-span-1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
            >
              <AdminUserProfileSummary
                user={user}
                processing={userActions.processing}
                onRequestAction={userActions.requestAction}
              />
            </motion.div>

            <motion.div
              className="lg:col-span-2 space-y-6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <AdminUserAccountInfo user={user} />
              <AdminUserProfileInfo user={user} />
              <AdminUserSocialLinks user={user} />
            </motion.div>
          </div>
        </TabsContent>

        <TabsContent value="edit">
          <AdminProfileEditor targetUser={user} onUpdate={fetchUser} />
        </TabsContent>
      </Tabs>

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={userActions.dialog.open}
        onOpenChange={userActions.setDialogOpen}
        title={userActions.dialog.title}
        description={userActions.dialog.description}
        onConfirm={userActions.confirmAction}
        variant={userActions.dialog.variant}
      />
    </div>
  )
}

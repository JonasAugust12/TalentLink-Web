'use client'

import { useCallback, useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import {
  ArrowLeft,
  MapPin,
  ShieldCheck,
  Star,
  Ban,
  CheckCircle,
  Trash2,
  Mail,
  Calendar,
} from 'lucide-react'
import { adminService } from '@/services/adminService'
import type { AdminUser } from '@/types/admin'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'

export default function UserDetailPage() {
  const t = useTranslations('Admin.userDetailPage')
  const params = useParams()
  const router = useRouter()
  const userId = params.id as string

  const [user, setUser] = useState<AdminUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean
    action: 'ban' | 'unban' | 'verify' | 'delete'
    title: string
    description: string
  }>({
    open: false,
    action: 'ban',
    title: '',
    description: '',
  })

  const fetchUser = useCallback(async () => {
    setLoading(true)
    try {
      const data = await adminService.getUser(userId)
      setUser(data)
    } catch (error) {
      console.error('Failed to fetch user:', error)
      toast.error(t('errorLoad'))
    } finally {
      setLoading(false)
    }
  }, [userId, t])

  useEffect(() => {
    fetchUser()
  }, [fetchUser])

  const openConfirmDialog = (action: 'ban' | 'unban' | 'verify' | 'delete') => {
    const name = user?.display_name || user?.username || 'this user'
    const configs = {
      ban: {
        title: t('banUser'),
        description: t('banConfirm', { name }),
      },
      unban: {
        title: t('unbanUser'),
        description: t('unbanConfirm', { name }),
      },
      verify: {
        title: t('verifyUser'),
        description: t('verifyConfirm', { name }),
      },
      delete: {
        title: t('deleteUser'),
        description: t('deleteConfirm', { name }),
      },
    }
    setConfirmDialog({
      open: true,
      action,
      ...configs[action],
    })
  }

  const handleConfirmAction = async () => {
    if (!user) return
    setActionLoading(true)
    setConfirmDialog((prev) => ({ ...prev, open: false }))

    try {
      switch (confirmDialog.action) {
        case 'ban':
          await adminService.banUser(user.id)
          toast.success(t('successBan'))
          break
        case 'unban':
          await adminService.unbanUser(user.id)
          toast.success(t('successUnban'))
          break
        case 'verify':
          await adminService.verifyUser(user.id)
          toast.success(t('successVerify'))
          break
        case 'delete':
          await adminService.deleteUser(user.id)
          toast.success(t('successDelete'))
          router.push('/admin/users')
          return
      }
      await fetchUser()
    } catch (error) {
      console.error('Failed to perform action:', error)
      toast.error(t('errorAction'))
    } finally {
      setActionLoading(false)
    }
  }

  const statusColor =
    user?.status === 'active'
      ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
      : user?.status === 'banned'
        ? 'bg-red-500/10 text-red-600 border-red-500/30'
        : 'bg-amber-500/10 text-amber-600 border-amber-500/30'

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-32 rounded bg-card/50 animate-pulse" />
        <div className="h-64 rounded-xl bg-card/50 animate-pulse" />
        <div className="h-48 rounded-xl bg-card/50 animate-pulse" />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="text-center py-16">
        <p className="text-muted-foreground text-lg">{t('userNotFound')}</p>
        <Button variant="outline" onClick={() => router.push('/admin/users')} className="mt-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t('backToUsers')}
        </Button>
      </div>
    )
  }

  return (
    <div>
      {/* Back Button */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Button
          variant="ghost"
          onClick={() => router.push('/admin/users')}
          className="mb-6 hover:bg-primary/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t('backToUsers')}
        </Button>
      </motion.div>

      {/* User Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="border-border/50 bg-card/70 backdrop-blur-sm mb-6">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div className="relative w-28 h-28 rounded-full overflow-hidden bg-gradient-to-br from-primary/20 to-primary/10 ring-4 ring-border/50">
                  {user.avatar_url ? (
                    <Image
                      src={user.avatar_url}
                      alt={user.display_name || user.username}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-primary">
                      {(user.display_name || user.username || '?').charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>

              {/* User Info */}
              <div className="flex-1 space-y-4">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h1 className="text-2xl font-bold">
                      {user.display_name || user.username}
                    </h1>
                    {user.is_verified && (
                      <ShieldCheck className="w-5 h-5 text-blue-500" />
                    )}
                    {user.is_featured && (
                      <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                    )}
                    {user.status === 'banned' && (
                      <Ban className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                  <p className="text-muted-foreground">@{user.username}</p>
                </div>

                {/* Badges */}
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="capitalize border-primary/30 text-primary">
                    {user.role}
                  </Badge>
                  <Badge variant="outline" className={statusColor}>
                    {user.status}
                  </Badge>
                  {user.is_featured && (
                    <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/30">
                      {t('featured')}
                    </Badge>
                  )}
                  {user.is_verified && (
                    <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/30">
                      {t('verified')}
                    </Badge>
                  )}
                </div>

                {/* Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  {user.email && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="w-4 h-4" />
                      <span>{user.email}</span>
                    </div>
                  )}
                  {(user.city || user.country) && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{[user.city, user.country].filter(Boolean).join(', ')}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {t('joined')} {new Date(user.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Bio */}
                {user.brief_bio && (
                  <p className="text-sm text-muted-foreground">{user.brief_bio}</p>
                )}

                {/* Genres */}
                {user.genres && user.genres.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {user.genres.map((genre) => (
                      <Badge key={genre.id} variant="secondary" className="text-xs">
                        {genre.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Admin Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold mb-4">{t('adminActions')}</h2>
            <div className="flex flex-wrap gap-3">
              {/* Verify Button */}
              {!user.is_verified && (
                <Button
                  onClick={() => openConfirmDialog('verify')}
                  disabled={actionLoading}
                  variant="outline"
                  className="gap-2 hover:bg-blue-500/10 hover:text-blue-600 hover:border-blue-500/30"
                >
                  <CheckCircle className="w-4 h-4" />
                  {t('verifyUser')}
                </Button>
              )}

              {/* Ban/Unban Button */}
              {user.status === 'banned' ? (
                <Button
                  onClick={() => openConfirmDialog('unban')}
                  disabled={actionLoading}
                  variant="outline"
                  className="gap-2 hover:bg-emerald-500/10 hover:text-emerald-600 hover:border-emerald-500/30"
                >
                  <CheckCircle className="w-4 h-4" />
                  {t('unbanUser')}
                </Button>
              ) : (
                user.role !== 'admin' && (
                  <Button
                    onClick={() => openConfirmDialog('ban')}
                    disabled={actionLoading}
                    variant="outline"
                    className="gap-2 hover:bg-red-500/10 hover:text-red-600 hover:border-red-500/30"
                  >
                    <Ban className="w-4 h-4" />
                    {t('banUser')}
                  </Button>
                )
              )}

              {/* Delete Button */}
              {user.role !== 'admin' && (
                <Button
                  onClick={() => openConfirmDialog('delete')}
                  disabled={actionLoading}
                  variant="outline"
                  className="gap-2 hover:bg-red-500/10 hover:text-red-600 hover:border-red-500/30"
                >
                  <Trash2 className="w-4 h-4" />
                  {t('deleteUser')}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Confirm Dialog */}
      <ConfirmDialog
        open={confirmDialog.open}
        onOpenChange={(open) => setConfirmDialog((prev) => ({ ...prev, open }))}
        title={confirmDialog.title}
        description={confirmDialog.description}
        onConfirm={handleConfirmAction}
        variant={
          confirmDialog.action === 'delete' || confirmDialog.action === 'ban'
            ? 'destructive'
            : 'default'
        }
      />
    </div>
  )
}

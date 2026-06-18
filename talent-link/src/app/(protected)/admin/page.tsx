'use client'

import { useEffect, useState } from 'react'
import { Users, Briefcase, UserCog } from 'lucide-react'
import { adminService } from '@/services/adminService'
import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { getAdminDashboardStats, type AdminDashboardStats } from '@/lib/adminDashboard'
import {
  AdminDashboardStatCard,
  dashboardStaggerContainer,
} from './_components/AdminDashboardStatCard'
import { AdminQuickGuide } from './_components/AdminQuickGuide'

export default function AdminDashboardPage() {
  const t = useTranslations('Admin')
  const [stats, setStats] = useState<AdminDashboardStats>({
    totalFeaturedUsers: 0,
    totalFeaturedJobs: 0,
    totalUsers: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [usersRes, jobsRes, allUsersRes] = await Promise.all([
          adminService.listFeaturedUsers({ limit: 1, offset: 0 }),
          adminService.listFeaturedJobs({ limit: 1, offset: 0 }),
          adminService.listUsers({ limit: 1, offset: 0 }),
        ])

        setStats(
          getAdminDashboardStats({
            allUsers: allUsersRes,
            featuredJobs: jobsRes,
            featuredUsers: usersRes,
          }),
        )
      } catch (error) {
        console.error('Failed to fetch stats:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  const cards = [
    {
      actionHref: '/admin/users',
      actionLabel: t('manageAllUsers'),
      description: t('stats.totalUsersDescription'),
      icon: UserCog,
      title: t('stats.totalUsers'),
      value: stats.totalUsers,
    },
    {
      actionHref: '/admin/featured-users',
      actionLabel: t('manageUsers'),
      description: t('stats.usersDescription'),
      icon: Users,
      title: t('stats.featuredUsers'),
      value: stats.totalFeaturedUsers,
    },
    {
      actionHref: '/admin/featured-jobs',
      actionLabel: t('manageJobs'),
      description: t('stats.jobsDescription'),
      icon: Briefcase,
      title: t('stats.featuredJobs'),
      value: stats.totalFeaturedJobs,
    },
  ]

  return (
    <div>
      {/* Header */}
      <motion.div
        className="mb-8"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl font-bold bg-linear-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
            {t('dashboard.title')}
          </h1>
        </div>
        <p className="text-muted-foreground text-md">{t('dashboard.subtitle')}</p>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        variants={dashboardStaggerContainer}
        initial="hidden"
        animate="show"
      >
        {cards.map((card) => (
          <AdminDashboardStatCard
            key={card.actionHref}
            actionHref={card.actionHref}
            actionLabel={card.actionLabel}
            description={card.description}
            icon={card.icon}
            loading={loading}
            title={card.title}
            totalLabel={t('stats.total')}
            value={card.value}
          />
        ))}
      </motion.div>

      {/* Instructions */}
      <AdminQuickGuide
        title={t('quickGuide.title')}
        items={[
          t('quickGuide.featuredUsersGuide'),
          t('quickGuide.featuredJobsGuide'),
          t('quickGuide.recommendedMax'),
        ]}
      />
    </div>
  )
}

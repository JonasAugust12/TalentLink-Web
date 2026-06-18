'use client'

import Link from 'next/link'
import type { ComponentType } from 'react'
import { ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface AdminDashboardStatCardProps {
  actionHref: string
  actionLabel: string
  description: string
  icon: ComponentType<{ className?: string }>
  loading: boolean
  title: string
  totalLabel: string
  value: number
}

export function AdminDashboardStatCard({
  actionHref,
  actionLabel,
  description,
  icon: Icon,
  loading,
  title,
  totalLabel,
  value,
}: AdminDashboardStatCardProps) {
  return (
    <motion.div variants={fadeInUp}>
      <Card className="group border-border/50 bg-card/70 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
        <CardContent className="p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="rounded-xl bg-linear-to-br from-primary/20 to-primary/10 p-3 transition-all group-hover:from-primary/30 group-hover:to-primary/20">
              <Icon className="h-7 w-7 text-primary" />
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary">{loading ? '...' : value}</div>
              <div className="text-xs text-muted-foreground">{totalLabel}</div>
            </div>
          </div>
          <h3 className="mb-2 text-xl font-semibold">{title}</h3>
          <p className="mb-4 text-sm text-muted-foreground">{description}</p>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="w-full transition-colors group-hover:bg-primary/10"
          >
            <Link href={actionHref} className="flex items-center justify-center gap-2">
              {actionLabel}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export const dashboardStaggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

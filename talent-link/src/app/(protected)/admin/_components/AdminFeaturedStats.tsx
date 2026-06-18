'use client'

import { motion } from 'framer-motion'

interface AdminFeaturedStatsProps {
  countLabel: string
  currentPage: number
  loading: boolean
  loadingLabel: string
  ofLabel: string
  pageLabel: string
  total: number
  totalPages: number
}

export function AdminFeaturedStats({
  countLabel,
  currentPage,
  loading,
  loadingLabel,
  ofLabel,
  pageLabel,
  total,
  totalPages,
}: AdminFeaturedStatsProps) {
  return (
    <motion.div
      className="mb-6 flex items-center justify-between rounded-lg border border-border/50 bg-card/50 p-4 backdrop-blur-sm"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
    >
      <div className="text-sm font-medium">
        {loading ? (
          <span className="text-muted-foreground">{loadingLabel}</span>
        ) : (
          <span>
            <span className="text-lg font-bold text-primary">{total}</span>{' '}
            <span className="text-muted-foreground">{countLabel}</span>
          </span>
        )}
      </div>
      <div className="text-sm text-muted-foreground">
        {pageLabel} <span className="font-medium text-foreground">{currentPage}</span> {ofLabel}{' '}
        <span className="font-medium text-foreground">{totalPages || 1}</span>
      </div>
    </motion.div>
  )
}

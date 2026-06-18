'use client'

import type { ComponentType, ReactNode } from 'react'
import { motion } from 'framer-motion'

interface AdminFeaturedGridProps<T extends { id: string }> {
  columnsClassName: string
  emptyIcon: ComponentType<{ className?: string }>
  emptyText: string
  items: T[]
  loading: boolean
  renderItem: (item: T) => ReactNode
  skeletonCount: number
}

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
}

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3 } },
}

export function AdminFeaturedGrid<T extends { id: string }>({
  columnsClassName,
  emptyIcon: EmptyIcon,
  emptyText,
  items,
  loading,
  renderItem,
  skeletonCount,
}: AdminFeaturedGridProps<T>) {
  if (loading) {
    return (
      <div className={columnsClassName}>
        {Array.from({ length: skeletonCount }).map((_, index) => (
          <div
            key={index}
            className="h-96 animate-pulse rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm"
          />
        ))}
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <motion.div
        className="rounded-xl border border-border/50 bg-card/30 py-16 text-center backdrop-blur-sm"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <EmptyIcon className="mx-auto mb-4 h-16 w-16 text-muted-foreground/50" />
        <p className="text-lg text-muted-foreground">{emptyText}</p>
      </motion.div>
    )
  }

  return (
    <motion.div
      className={columnsClassName}
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {items.map((item) => (
        <motion.div key={item.id} variants={fadeInUp}>
          {renderItem(item)}
        </motion.div>
      ))}
    </motion.div>
  )
}

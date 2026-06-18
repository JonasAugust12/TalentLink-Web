'use client'

import { Plus } from 'lucide-react'
import { motion } from 'framer-motion'

import { Button } from '@/components/ui/button'

interface AdminFeaturedHeaderProps {
  actionLabel: string
  description: string
  onAction: () => void
  title: string
}

export function AdminFeaturedHeader({
  actionLabel,
  description,
  onAction,
  title,
}: AdminFeaturedHeaderProps) {
  return (
    <motion.div
      className="mb-8"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-2 flex items-center justify-between">
        <h1 className="bg-linear-to-r from-foreground to-foreground/60 bg-clip-text text-4xl font-bold text-transparent">
          {title}
        </h1>
        <Button onClick={onAction} className="gap-2">
          <Plus className="h-4 w-4" />
          {actionLabel}
        </Button>
      </div>
      <p className="text-lg text-muted-foreground">{description}</p>
    </motion.div>
  )
}

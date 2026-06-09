'use client'

import type { LucideIcon } from 'lucide-react'

interface ProfileEmptyStateProps {
  icon?: LucideIcon
  message: string
}

export function ProfileEmptyState({ icon: Icon, message }: ProfileEmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-border/70 bg-muted/20 px-5 py-4 text-sm text-muted-foreground">
      <div className="flex items-center gap-2">
        {Icon ? <Icon className="h-4 w-4 text-primary" /> : null}
        <span>{message}</span>
      </div>
    </div>
  )
}

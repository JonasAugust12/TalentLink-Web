'use client'

import { CheckCircle2, Clock3, FileText, Play, XCircle } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Badge } from '@/components/ui/badge'

const STATUS_CONFIG = {
  pending_review: { icon: Clock3, variant: 'secondary' },
  under_review: { icon: Play, variant: 'default' },
  accepted: { icon: CheckCircle2, variant: 'default' },
  rejected: { icon: XCircle, variant: 'destructive' },
  skipped: { icon: FileText, variant: 'outline' },
  withdrawn: { icon: FileText, variant: 'outline' },
} as const

interface ApplicationStatusBadgeProps {
  status: string
}

export function ApplicationStatusBadge({ status }: ApplicationStatusBadgeProps) {
  const t = useTranslations('ApplicationStatus')
  const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG]
  const Icon = config?.icon ?? FileText

  return (
    <Badge variant={config?.variant ?? 'outline'} className="gap-1.5">
      <Icon className="h-3 w-3" />
      {t.has(status) ? t(status) : status.replaceAll('_', ' ')}
    </Badge>
  )
}

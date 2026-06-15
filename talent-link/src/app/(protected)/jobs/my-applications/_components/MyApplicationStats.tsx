'use client'

import { useTranslations } from 'next-intl'

import { Card, CardContent } from '@/components/ui/card'

interface MyApplicationStatsProps {
  stats: { accepted: number; pending: number; rejected: number; total: number }
}

export function MyApplicationStats({ stats }: MyApplicationStatsProps) {
  const t = useTranslations('MyApplications.stats')
  const items = [
    { key: 'total', value: stats.total },
    { key: 'pending', value: stats.pending },
    { key: 'accepted', value: stats.accepted },
    { key: 'rejected', value: stats.rejected },
  ] as const

  if (stats.total === 0) return null

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {items.map((item) => (
        <Card key={item.key} className="shadow-none">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">{t(item.key)}</p>
            <p className="mt-1 text-2xl font-semibold">{item.value}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

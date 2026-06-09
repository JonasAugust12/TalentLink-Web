'use client'

import type { ReactNode } from 'react'

import { Card, CardContent } from '@/components/ui/card'

interface ProfileSectionProps {
  title: string
  action?: ReactNode
  children: ReactNode
  framed?: boolean
  className?: string
}

export function ProfileSection({
  title,
  action,
  children,
  framed = false,
  className = '',
}: ProfileSectionProps) {
  const content = framed ? (
    <Card className="border-border/50 bg-card shadow-xs">
      <CardContent className="p-5 md:p-6">{children}</CardContent>
    </Card>
  ) : (
    children
  )

  return (
    <section className={className}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight text-foreground md:text-2xl">
          {title}
        </h2>
        {action}
      </div>
      {content}
    </section>
  )
}

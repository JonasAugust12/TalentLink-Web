import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, RefreshCcw } from 'lucide-react'

import { Button } from '@/components/ui/button'

interface ApplicationsPageLayoutProps {
  backHref: string
  backLabel: string
  children: ReactNode
  onRefresh: () => void
  refreshLabel: string
  refreshing: boolean
  refreshingLabel: string
  subtitle: string
  title: string
  viewJobHref?: string
  viewJobLabel?: string
}

export function ApplicationsPageLayout({
  backHref,
  backLabel,
  children,
  onRefresh,
  refreshLabel,
  refreshing,
  refreshingLabel,
  subtitle,
  title,
  viewJobHref,
  viewJobLabel,
}: ApplicationsPageLayoutProps) {
  return (
    <div className="min-h-screen bg-muted/20">
      <section className="border-b bg-background pt-24 pb-10 md:pt-32 md:pb-12">
        <div className="mx-auto w-full max-w-[1320px] space-y-3 px-4 md:px-6">
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
          <p className="max-w-2xl text-muted-foreground md:text-lg">{subtitle}</p>
        </div>
      </section>

      <main className="mx-auto w-full max-w-[1320px] px-4 py-8 md:px-6 md:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Button variant="ghost" asChild>
              <Link href={backHref}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                {backLabel}
              </Link>
            </Button>
            {viewJobHref && viewJobLabel && (
              <Button variant="outline" asChild>
                <Link href={viewJobHref}>{viewJobLabel}</Link>
              </Button>
            )}
          </div>
          <Button variant="ghost" disabled={refreshing} onClick={onRefresh}>
            <RefreshCcw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? refreshingLabel : refreshLabel}
          </Button>
        </div>
        {children}
      </main>
    </div>
  )
}

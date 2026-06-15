'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, Plus, RefreshCcw } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'

interface MyJobPostsPageLayoutProps {
  children: ReactNode
  onRefresh: () => void
  refreshing: boolean
}

export function MyJobPostsPageLayout({
  children,
  onRefresh,
  refreshing,
}: MyJobPostsPageLayoutProps) {
  const t = useTranslations('MyPosts')
  const tCommon = useTranslations('Common')

  return (
    <div className="min-h-screen bg-muted/20">
      <section className="border-b bg-background pt-24 pb-10 md:pt-32 md:pb-12">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 px-4 md:flex-row md:items-end md:justify-between md:px-6">
          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{t('title')}</h1>
            <p className="text-muted-foreground md:text-lg">{t('subtitle')}</p>
          </div>
          <Button size="lg" asChild>
            <Link href="/jobs/post">
              <Plus className="mr-2 h-4 w-4" />
              {t('createJob')}
            </Link>
          </Button>
        </div>
      </section>

      <main className="mx-auto w-full max-w-[1320px] px-4 py-8 md:px-6 md:py-12">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Button variant="ghost" asChild>
            <Link href="/jobs">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {tCommon('back')}
            </Link>
          </Button>
          <Button variant="ghost" disabled={refreshing} onClick={onRefresh}>
            <RefreshCcw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            {refreshing ? t('refreshing') : t('refresh')}
          </Button>
        </div>
        {children}
      </main>
    </div>
  )
}

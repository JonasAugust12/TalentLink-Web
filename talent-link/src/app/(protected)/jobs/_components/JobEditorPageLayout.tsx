import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'

interface JobEditorPageLayoutProps {
  action?: ReactNode
  backHref: string
  backLabel: string
  children: ReactNode
  subtitle: string
  title: string
}

export function JobEditorPageLayout({
  action,
  backHref,
  backLabel,
  children,
  subtitle,
  title,
}: JobEditorPageLayoutProps) {
  return (
    <div className="min-h-screen bg-muted/20">
      <section className="border-b bg-background pt-24 pb-10 md:pt-32 md:pb-12">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-6 px-4 md:flex-row md:items-end md:justify-between md:px-6">
          <div className="max-w-3xl space-y-3">
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
            <p className="text-base text-muted-foreground md:text-lg">{subtitle}</p>
          </div>
          {action}
        </div>
      </section>

      <main className="mx-auto w-full max-w-[1320px] px-4 py-8 md:px-6 md:py-12">
        <Button variant="ghost" className="mb-6" asChild>
          <Link href={backHref}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {backLabel}
          </Link>
        </Button>
        {children}
      </main>
    </div>
  )
}

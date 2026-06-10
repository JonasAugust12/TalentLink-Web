import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Plus } from 'lucide-react'

import { Button } from '@/components/ui/button'

export function JobPoolHero() {
  const t = useTranslations('JobPool')

  return (
    <section className="relative border-b pt-24 pb-12 md:pt-32 md:pb-16 overflow-hidden bg-linear-to-br from-primary/15 via-primary/8 to-primary/5">
      <div className="absolute inset-0 bg-linear-to-br from-primary/20 via-primary/10 to-transparent animate-pulse" />
      <div
        className="absolute inset-0 opacity-30 animate-[gridMove_8s_linear_infinite]"
        style={{
          backgroundImage: `
            linear-gradient(to right, hsl(var(--primary) / 0.3) 1px, transparent 1px),
            linear-gradient(to bottom, hsl(var(--primary) / 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
      />
      <div className="absolute top-0 left-0 w-full h-[2px] bg-linear-to-r from-transparent via-primary/70 to-transparent animate-shimmer" />
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-linear-to-r from-transparent via-primary/50 to-transparent" />

      <div className="relative mx-auto w-full max-w-[1320px] px-4 md:px-6 z-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight relative">
              <span className="relative z-10">{t('title')}</span>
              <span className="absolute inset-0 bg-linear-to-r from-primary/40 via-primary/30 to-primary/20 blur-2xl animate-pulse opacity-60" />
            </h1>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed relative z-10">
              {t('subtitle')}
            </p>
          </div>
          <div className="shrink-0 relative z-10">
            <Button size="lg" className="w-full md:w-auto" asChild>
              <Link href="/jobs/post">
                <Plus className="w-4 h-4 mr-2" />
                {t('postJob')}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

'use client'

import { motion } from 'framer-motion'
import { useTranslations } from 'next-intl'

export function DiscoveryHero() {
  const t = useTranslations('Discovery')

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
        <motion.div
          className="max-w-3xl"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <h1 className="text-3xl md:text-4xl font-bold mb-3 tracking-tight relative">
            <span className="relative z-10">{t('hero.title')}</span>
            <span className="absolute inset-0 bg-linear-to-r from-primary/40 via-primary/30 to-primary/20 blur-2xl animate-pulse opacity-60" />
          </h1>
          <p className="text-base md:text-lg text-muted-foreground leading-relaxed relative z-10">
            {t('hero.subtitle')}
          </p>
        </motion.div>
      </div>
    </section>
  )
}

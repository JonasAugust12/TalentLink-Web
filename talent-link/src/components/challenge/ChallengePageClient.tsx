'use client'

import { motion, type Variants } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { RefreshCcw, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import ChallengeHero from './ChallengeHero'
import ChallengeCard from './ChallengeCard'
import { useChallengeLanding } from './useChallengeLanding'

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

const staggerContainer: Variants = {
  hidden: { opacity: 1 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

export default function ChallengePageClient() {
  const t = useTranslations('Challenge.landing')
  const tc = useTranslations('Challenge.common')
  const landing = useChallengeLanding({ loadError: t('loadError') })

  return (
    <div className="relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute left-1/2 top-0 h-105 w-[80vw] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-90 w-90 rounded-full bg-accent/40 blur-[120px]" />

      <motion.div
        className="relative z-10 mx-auto w-full max-w-330 px-4 pb-24 pt-28 md:px-6 lg:px-8"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={fadeInUp}>
          <ChallengeHero beat={landing.heroBeat} loading={landing.loadingBeats} />
        </motion.div>

        <motion.section className="mt-16" variants={fadeInUp}>
          <div className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/70 px-4 py-2 text-sm font-medium text-primary">
                <Sparkles className="h-4 w-4" />
                {t('badge')}
              </div>
              <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                {t('heading')}
              </h2>
              <p className="mt-2 max-w-2xl text-muted-foreground">{t('description')}</p>
            </div>
          </div>

          <div className="mb-8 flex flex-wrap gap-3">
            <Button
              type="button"
              variant={!landing.selectedGenre ? 'default' : 'outline'}
              className="shrink-0 rounded-full"
              onClick={() => landing.setSelectedGenre(undefined)}
            >
              {tc('all')}
            </Button>
            {landing.loadingGenres
              ? [0, 1, 2, 3].map((item) => (
                  <span key={item} className="h-10 w-24 animate-pulse rounded-full bg-muted/70" />
                ))
              : landing.genres.map((genre) => (
                  <Button
                    key={genre.id}
                    type="button"
                    variant={landing.selectedGenre === genre.name ? 'default' : 'outline'}
                    className="shrink-0 rounded-full"
                    onClick={() => landing.setSelectedGenre(genre.name)}
                  >
                    {genre.name}
                  </Button>
                ))}
          </div>

          {landing.error ? (
            <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
              <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                <p className="text-muted-foreground">{landing.error}</p>
                <Button className="gap-2" onClick={() => landing.fetchBeats(landing.selectedGenre)}>
                  <RefreshCcw className="h-4 w-4" />
                  {tc('tryAgain')}
                </Button>
              </CardContent>
            </Card>
          ) : landing.loadingBeats ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <Card
                  key={item}
                  className="overflow-hidden border-border/40 bg-card/70 backdrop-blur-sm"
                >
                  <CardContent className="p-4">
                    <div className="mb-4 aspect-square animate-pulse rounded-2xl bg-muted/70" />
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 space-y-3">
                        <div className="h-6 w-3/4 animate-pulse rounded-full bg-muted/70" />
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 animate-pulse rounded-full bg-muted/70" />
                          <div className="h-4 w-28 animate-pulse rounded-full bg-muted/70" />
                        </div>
                      </div>
                      <div className="h-9 w-9 animate-pulse rounded-full bg-muted/70" />
                    </div>
                    <div className="mt-5 flex items-end justify-between gap-4">
                      <div className="flex h-6 items-end gap-1">
                        {[0, 1, 2, 3, 4, 5].map((bar) => (
                          <span
                            key={bar}
                            className="w-1 animate-pulse rounded-full bg-primary/40"
                            style={{ height: `${10 + ((bar * 9) % 18)}px` }}
                          />
                        ))}
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 w-16 animate-pulse rounded-full bg-muted/70" />
                        <div className="h-3 w-10 animate-pulse rounded-full bg-muted/70" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : landing.beats.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {landing.beats.map((beat) => (
                <ChallengeCard key={beat.id} beat={beat} />
              ))}
            </div>
          ) : (
            <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
              <CardContent className="p-8 text-center text-muted-foreground">
                {t('empty')}
              </CardContent>
            </Card>
          )}
        </motion.section>
      </motion.div>
    </div>
  )
}

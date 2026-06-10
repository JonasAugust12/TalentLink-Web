'use client'

import { motion, type Variants } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { MapPin, Music, Sparkles } from 'lucide-react'

import ArtistCard from '@/components/artist/ArtistCard'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { DiscoveryItem } from '@/lib/discovery'

import type { DiscoveryTab } from './discoveryTypes'

interface DiscoveryResultsProps {
  activeTab: DiscoveryTab
  animationKey: string
  artists: DiscoveryItem[]
  displayCount: number
  loading: boolean
  venues: DiscoveryItem[]
  onTabChange: (value: DiscoveryTab) => void
}

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
}

const staggerContainer: Variants = {
  hidden: { opacity: 1 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="h-96 rounded-xl border border-border bg-card animate-pulse" />
      ))}
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="text-center py-12 border border-dashed border-border rounded-xl">
      <p className="text-muted-foreground">{text}</p>
    </div>
  )
}

function ItemGrid({ items, animationKey }: { items: DiscoveryItem[]; animationKey: string }) {
  const tOptions = useTranslations('options')

  return (
    <motion.div
      key={animationKey}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      initial="hidden"
      animate="show"
      variants={staggerContainer}
    >
      {items.map((item) => (
        <motion.div key={item.id} variants={fadeInUp} className="h-full">
          <ArtistCard {...item} roleLabel={tOptions(`roles.${item.role}`)} />
        </motion.div>
      ))}
    </motion.div>
  )
}

function SectionHeader({
  count,
  icon,
  title,
}: {
  count: number
  icon: 'artists' | 'venues'
  title: string
}) {
  const Icon = icon === 'artists' ? Music : MapPin

  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="bg-primary/10 p-2.5 rounded-full ring-4 ring-primary/5">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <div className="bg-muted text-muted-foreground text-[10px] font-bold px-2 py-0.5 rounded-full min-w-[20px] h-5 flex items-center justify-center border border-border/40">
        {count}
      </div>
    </div>
  )
}

export function DiscoveryResults({
  activeTab,
  animationKey,
  artists,
  displayCount,
  loading,
  venues,
  onTabChange,
}: DiscoveryResultsProps) {
  const t = useTranslations('Discovery')
  const tCommon = useTranslations('Common')

  return (
    <Tabs value={activeTab} onValueChange={(value) => onTabChange(value as DiscoveryTab)}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <TabsList className="h-11 p-1 bg-muted/50 backdrop-blur-sm border border-border/40">
          <TabsTrigger value="all" className="px-5 text-sm gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            {t('tabs.all')}
          </TabsTrigger>
          <TabsTrigger value="artists" className="px-5 text-sm gap-2">
            <Music className="w-3.5 h-3.5" />
            {t('tabs.artists')}
          </TabsTrigger>
          <TabsTrigger value="venues" className="px-5 text-sm gap-2">
            <MapPin className="w-3.5 h-3.5" />
            {t('tabs.venues')}
          </TabsTrigger>
        </TabsList>

        <div className="px-4 py-1.5 bg-muted/60 backdrop-blur-sm border border-border/40 rounded-full text-xs font-semibold text-muted-foreground shadow-sm">
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" />
              {tCommon('loading')}
            </span>
          ) : (
            `${displayCount} ${tCommon('results') || 'results'}`
          )}
        </div>
      </div>

      {loading ? (
        <LoadingGrid />
      ) : (
        <>
          <TabsContent value="all" className="mt-0 space-y-10">
            {artists.length === 0 && venues.length === 0 ? (
              <EmptyState text={t('noResults')} />
            ) : (
              <>
                {artists.length > 0 ? (
                  <section>
                    <SectionHeader
                      count={artists.length}
                      icon="artists"
                      title={t('sections.artists')}
                    />
                    <ItemGrid items={artists} animationKey={`artists-${animationKey}`} />
                  </section>
                ) : null}

                {venues.length > 0 ? (
                  <section>
                    <SectionHeader
                      count={venues.length}
                      icon="venues"
                      title={t('sections.venues')}
                    />
                    <ItemGrid items={venues} animationKey={`venues-${animationKey}`} />
                  </section>
                ) : null}
              </>
            )}
          </TabsContent>

          <TabsContent value="artists" className="mt-0">
            {artists.length > 0 ? (
              <ItemGrid items={artists} animationKey={`artists-tab-${animationKey}`} />
            ) : (
              <EmptyState text={t('noResults')} />
            )}
          </TabsContent>

          <TabsContent value="venues" className="mt-0">
            {venues.length > 0 ? (
              <ItemGrid items={venues} animationKey={`venues-tab-${animationKey}`} />
            ) : (
              <EmptyState text={t('noResults')} />
            )}
          </TabsContent>
        </>
      )}
    </Tabs>
  )
}

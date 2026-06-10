import Link from 'next/link'
import { motion, type Variants } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { Briefcase, Disc, Loader2, Mic, Sparkles } from 'lucide-react'

import JobCard from '@/components/jobs/JobCard'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import type { JobType, JobWithCreator } from './jobPoolTypes'

interface JobPoolResultsProps {
  activeTab: JobType
  animationKey: string
  hasActiveFilters: boolean
  jobs: JobWithCreator[]
  loading: boolean
  onApply: (job: JobWithCreator) => void
  onClearFilters: () => void
  onTabChange: (value: JobType) => void
  onToggleSave: (jobId: string) => void
  onViewDetails: (jobId: string) => void
  isJobSaved: (jobId: string) => boolean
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

const jobTabs: JobType[] = ['all', 'producer', 'singer', 'saved']

function EmptyIcon({ tab }: { tab: JobType }) {
  if (tab === 'producer') return <Disc className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
  if (tab === 'singer') return <Mic className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
  return <Briefcase className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
}

export function JobPoolResults({
  activeTab,
  animationKey,
  hasActiveFilters,
  jobs,
  loading,
  onApply,
  onClearFilters,
  onTabChange,
  onToggleSave,
  onViewDetails,
  isJobSaved,
}: JobPoolResultsProps) {
  const t = useTranslations('JobPool')
  const tCommon = useTranslations('Common')

  const emptyTitle = (tab: JobType) => {
    if (tab === 'producer') return t('emptyProducers.title')
    if (tab === 'singer') return t('emptySingers.title')
    if (tab === 'saved') return t('emptySaved.title')
    return t('emptyState.title')
  }

  const emptyDescription = (tab: JobType) => {
    if (tab === 'producer') return t('emptyProducers.description')
    if (tab === 'singer') return t('emptySingers.description')
    if (tab === 'saved') return t('emptySaved.description')
    return t('emptyState.description')
  }

  return (
    <Tabs value={activeTab} onValueChange={(value) => onTabChange(value as JobType)}>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <TabsList className="h-11 p-1 bg-muted/50 backdrop-blur-sm border border-border/40">
          <TabsTrigger value="all" className="px-5 text-sm gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            {t('tabs.all')}
          </TabsTrigger>
          <TabsTrigger value="producer" className="px-5 text-sm gap-2">
            <Disc className="w-3.5 h-3.5" />
            {t('tabs.forProducers')}
          </TabsTrigger>
          <TabsTrigger value="singer" className="px-5 text-sm gap-2">
            <Mic className="w-3.5 h-3.5" />
            {t('tabs.forSingers')}
          </TabsTrigger>
          <TabsTrigger value="saved" className="px-5 text-sm gap-2">
            <Briefcase className="w-3.5 h-3.5" />
            {t('tabs.saved')}
          </TabsTrigger>
        </TabsList>

        <div className="px-4 py-1.5 bg-muted/60 backdrop-blur-sm border border-border/40 rounded-full text-xs font-semibold text-muted-foreground shadow-sm">
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary/40 animate-pulse" />
              {tCommon('loading')}
            </span>
          ) : (
            `${jobs.length} ${tCommon('results') || 'results'}`
          )}
        </div>
      </div>

      {jobTabs.map((tab) => (
        <TabsContent key={tab} value={tab} className="mt-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
            </div>
          ) : jobs.length > 0 ? (
            <motion.div
              key={`${tab}-${animationKey}`}
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-1"
              initial="hidden"
              animate="show"
              variants={staggerContainer}
            >
              {jobs.map((job) => (
                <motion.div key={job.id} variants={fadeInUp}>
                  <Link
                    href={`/jobs/${job.id}`}
                    className="block h-full cursor-pointer hover:no-underline"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <JobCard
                      job={job}
                      isSaved={isJobSaved(job.id)}
                      onToggleSave={onToggleSave}
                      onViewDetails={onViewDetails}
                      onApply={() => onApply(job)}
                    />
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <Card className="p-12 text-center">
              <EmptyIcon tab={tab} />
              <h3 className="text-lg font-semibold mb-2">{emptyTitle(tab)}</h3>
              <p className="text-muted-foreground mb-4">{emptyDescription(tab)}</p>
              {hasActiveFilters && tab !== 'saved' ? (
                <Button variant="outline" onClick={onClearFilters}>
                  {t('emptyState.clearFilters')}
                </Button>
              ) : null}
            </Card>
          )}
        </TabsContent>
      ))}
    </Tabs>
  )
}

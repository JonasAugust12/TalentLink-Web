'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Plus, RefreshCcw, Trophy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ScoreAnalysisDialog from '@/components/leaderboard/ScoreAnalysisDialog'
import MyChallengeStats from './MyChallengeStats'
import MyEntriesGrid from './MyEntriesGrid'
import SavedChallengesList from './SavedChallengesList'
import { getMyChallengeStatCards } from './myChallengesHelpers'
import { useMyChallengesDashboard } from './useMyChallengesDashboard'

export default function MyChallengesPageClient() {
  const t = useTranslations('Challenge.my')
  const tc = useTranslations('Challenge.common')
  const tt = useTranslations('Challenge.toast')
  const dashboard = useMyChallengesDashboard({
    t: {
      entryDeleteError: tt('entryDeleteError'),
      entryDeleteSuccess: tt('entryDeleteSuccess'),
      loadError: t('loadError'),
      voteError: tt('voteError'),
      voteSuccess: tt('voteSuccess'),
    },
  })
  const statCards = getMyChallengeStatCards(dashboard.stats, {
    avg: (values) => t('avg', values),
    bestScore: t('bestScore'),
    received: t('received'),
    submitted: t('submitted'),
    totalEntries: t('totalEntries'),
    totalVotes: t('totalVotes'),
  })

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute right-0 top-0 h-105 w-105 rounded-full bg-primary/15 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-90 w-90 rounded-full bg-accent/35 blur-[120px]" />

      <div className="relative z-10 mx-auto w-full max-w-330 px-4 pb-24 pt-28 md:px-6 lg:px-8">
        <section className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/70 px-4 py-2 text-sm font-medium text-primary backdrop-blur-sm">
              <Trophy className="h-4 w-4" />
              {t('badge')}
            </div>
            <h1 className="max-w-3xl text-4xl font-black tracking-tight text-foreground md:text-6xl">
              {t('title')}
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{t('description')}</p>
          </div>
          <Button
            asChild
            className="w-full gap-2 rounded-full shadow-lg shadow-primary/20 sm:w-fit"
          >
            <Link href="/challenge/upload">
              <Plus className="h-4 w-4" />
              {t('uploadBeat')}
            </Link>
          </Button>
        </section>

        {dashboard.loading ? (
          <MyChallengesSkeleton />
        ) : dashboard.error ? (
          <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
            <CardContent className="flex min-h-80 flex-col items-center justify-center gap-4 p-8 text-center">
              <p className="text-muted-foreground">{dashboard.error}</p>
              <Button className="gap-2" onClick={dashboard.loadDashboard}>
                <RefreshCcw className="h-4 w-4" />
                {tc('tryAgain')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <MyChallengeStats stats={statCards} />

            <Card className="mt-10 border-border/40 bg-card/70 backdrop-blur-sm">
              <CardContent className="p-4 md:p-6">
                <Tabs defaultValue="entries" className="gap-6">
                  <TabsList className="h-auto w-full justify-start overflow-x-auto rounded-none border-b border-border/50 bg-transparent p-0">
                    <TabsTrigger
                      value="entries"
                      className="rounded-none border-b-2 border-transparent px-0 py-4 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none md:px-4"
                    >
                      {t('myEntries')}
                      <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        {dashboard.entries.length}
                      </span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="challenges"
                      className="rounded-none border-b-2 border-transparent px-4 py-4 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                    >
                      {t('myChallenges')}
                      <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        {dashboard.beats.length}
                      </span>
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="entries" className="mt-0">
                    <MyEntriesGrid
                      entries={dashboard.entries}
                      onSelectEntry={dashboard.setSelectedEntry}
                    />
                  </TabsContent>
                  <TabsContent value="challenges" className="mt-0">
                    <SavedChallengesList challenges={dashboard.beats} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <ScoreAnalysisDialog
        entry={dashboard.selectedEntry}
        currentUserId={dashboard.currentUserId}
        open={Boolean(dashboard.selectedEntry)}
        onOpenChange={(open) => {
          if (!open) dashboard.setSelectedEntry(null)
        }}
        onVoteEntry={dashboard.handleVoteEntry}
        onDeleteEntry={dashboard.handleDeleteEntry}
      />
    </div>
  )
}

function MyChallengesSkeleton() {
  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="h-36 animate-pulse rounded-2xl border border-border/40 bg-card/70"
          />
        ))}
      </div>
      <Card className="border-border/40 bg-card/70">
        <CardContent className="space-y-4 p-6">
          <div className="h-12 animate-pulse rounded-xl bg-muted/70" />
          <div className="grid gap-6 lg:grid-cols-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-80 animate-pulse rounded-2xl bg-muted/70" />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

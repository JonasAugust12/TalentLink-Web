'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { BarChart3, Heart, Plus, RefreshCcw, Trophy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ScoreAnalysisDialog from '@/components/leaderboard/ScoreAnalysisDialog'
import { challengeService } from '@/services/challengeService'
import { useAuthStore } from '@/stores/authStore'
import type { Beat, BeatLeaderboardEntry, BeatStatsResponse } from '@/types/challenge'
import MyChallengeStats from './MyChallengeStats'
import MyEntriesGrid from './MyEntriesGrid'
import SavedChallengesList from './SavedChallengesList'

const emptyStats: BeatStatsResponse = {
  average_score: 0,
  best_score: 0,
  total_entries: 0,
  total_votes_received: 0,
  user_id: '',
}

function formatScore(value: number) {
  if (!Number.isFinite(value)) return '0'
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

export default function MyChallengesPageClient() {
  const t = useTranslations('Challenge.my')
  const tc = useTranslations('Challenge.common')
  const tt = useTranslations('Challenge.toast')
  const user = useAuthStore((state) => state.user)
  const [stats, setStats] = useState<BeatStatsResponse>(emptyStats)
  const [entries, setEntries] = useState<BeatLeaderboardEntry[]>([])
  const [beats, setBeats] = useState<Beat[]>([])
  const [selectedEntry, setSelectedEntry] = useState<BeatLeaderboardEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    setError(null)
    try {
      const [statsResponse, entriesResponse, beatsResponse] = await Promise.all([
        challengeService.getBeatStats(user.id),
        challengeService.listMyBeatEntries({ page: 1, page_size: 20 }),
        challengeService.listMyBeats({ page: 1, page_size: 20 }),
      ])
      setStats(statsResponse)
      setEntries(entriesResponse.entries ?? [])
      setBeats(beatsResponse.beats ?? [])
    } catch (err) {
      console.error('Failed to load challenge dashboard', err)
      setError(t('loadError'))
      setStats({ ...emptyStats, user_id: user.id })
      setEntries([])
      setBeats([])
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    loadDashboard()
  }, [loadDashboard])

  const statCards = useMemo(
    () => [
      {
        label: t('totalEntries'),
        value: String(stats.total_entries),
        meta: t('submitted'),
        icon: Trophy,
        tone: 'primary' as const,
      },
      {
        label: t('bestScore'),
        value: formatScore(stats.best_score),
        meta: t('avg', { score: formatScore(stats.average_score) }),
        icon: BarChart3,
        tone: 'foreground' as const,
      },
      {
        label: t('totalVotes'),
        value: String(stats.total_votes_received),
        meta: t('received'),
        icon: Heart,
        tone: 'accent' as const,
      },
    ],
    [stats],
  )

  const handleVoteEntry = async (entry: BeatLeaderboardEntry) => {
    try {
      await challengeService.voteBeatEntry(entry.id)
      setEntries((currentEntries) =>
        currentEntries.map((item) =>
          item.id === entry.id ? { ...item, vote_count: item.vote_count + 1 } : item,
        ),
      )
      setSelectedEntry((currentEntry) =>
        currentEntry?.id === entry.id
          ? { ...currentEntry, vote_count: currentEntry.vote_count + 1 }
          : currentEntry,
      )
      toast.success(tt('voteSuccess'))
    } catch (err) {
      console.error('Failed to vote entry', err)
      toast.error(tt('voteError'))
    }
  }

  const handleDeleteEntry = async (entry: BeatLeaderboardEntry) => {
    try {
      await challengeService.deleteBeatEntry(entry.id)
      setEntries((currentEntries) => currentEntries.filter((item) => item.id !== entry.id))
      setSelectedEntry((currentEntry) => (currentEntry?.id === entry.id ? null : currentEntry))
      toast.success(tt('entryDeleteSuccess'))
    } catch (err) {
      console.error('Failed to delete entry', err)
      toast.error(tt('entryDeleteError'))
    }
  }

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

        {loading ? (
          <MyChallengesSkeleton />
        ) : error ? (
          <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
            <CardContent className="flex min-h-80 flex-col items-center justify-center gap-4 p-8 text-center">
              <p className="text-muted-foreground">{error}</p>
              <Button className="gap-2" onClick={loadDashboard}>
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
                        {entries.length}
                      </span>
                    </TabsTrigger>
                    <TabsTrigger
                      value="challenges"
                      className="rounded-none border-b-2 border-transparent px-4 py-4 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                    >
                      {t('myChallenges')}
                      <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        {beats.length}
                      </span>
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="entries" className="mt-0">
                    <MyEntriesGrid entries={entries} onSelectEntry={setSelectedEntry} />
                  </TabsContent>
                  <TabsContent value="challenges" className="mt-0">
                    <SavedChallengesList challenges={beats} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <ScoreAnalysisDialog
        entry={selectedEntry}
        currentUserId={user?.id}
        open={Boolean(selectedEntry)}
        onOpenChange={(open) => {
          if (!open) setSelectedEntry(null)
        }}
        onVoteEntry={handleVoteEntry}
        onDeleteEntry={handleDeleteEntry}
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

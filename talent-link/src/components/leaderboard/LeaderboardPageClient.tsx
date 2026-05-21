'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { motion, type Variants } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { ArrowLeft, RefreshCcw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { challengeService } from '@/services/challengeService'
import { useAudioStore } from '@/stores/audioStore'
import { useAuthStore } from '@/stores/authStore'
import type { Beat, BeatLeaderboardEntry } from '@/types/challenge'
import LeaderboardHero from './LeaderboardHero'
import WinnersPodium from './WinnersPodium'
import RankingList from './RankingList'
import ScoreAnalysisDialog from './ScoreAnalysisDialog'

interface LeaderboardPageClientProps {
  beatId: string
}

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

const staggerContainer: Variants = {
  hidden: { opacity: 1 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

export default function LeaderboardPageClient({ beatId }: LeaderboardPageClientProps) {
  const t = useTranslations('Challenge.leaderboard')
  const tc = useTranslations('Challenge.common')
  const tt = useTranslations('Challenge.toast')
  const user = useAuthStore((state) => state.user)
  const playBeat = useAudioStore((state) => state.playBeat)
  const [beat, setBeat] = useState<Beat | null>(null)
  const [entries, setEntries] = useState<BeatLeaderboardEntry[]>([])
  const [selectedEntry, setSelectedEntry] = useState<BeatLeaderboardEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadLeaderboard = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [beatResponse, leaderboardResponse] = await Promise.all([
        challengeService.getBeat(beatId),
        challengeService.getBeatLeaderboard(beatId, {
          limit: 20,
          offset: 0,
          include_unscored: true,
        }),
      ])
      setBeat(beatResponse)
      setEntries(leaderboardResponse.entries ?? [])
    } catch (err) {
      console.error('Failed to load beat leaderboard', err)
      setError(t('loadError'))
      setBeat(null)
      setEntries([])
    } finally {
      setLoading(false)
    }
  }, [beatId])

  useEffect(() => {
    loadLeaderboard()
  }, [loadLeaderboard])

  const handlePlayEntry = (entry: BeatLeaderboardEntry) => {
    if (!entry.audio_url) return
    playBeat({
      id: entry.id,
      audio_url: entry.audio_url,
      bpm: 0,
      cover_image_url: entry.avatar_url || '',
      created_at: entry.created_at,
      creator_avatar_url: entry.avatar_url,
      creator_id: entry.user_id,
      creator_username: entry.username,
      description: entry.explanation || '',
      duration_seconds: 0,
      entry_count: 0,
      genre: entry.scoring_status,
      is_active: true,
      key_signature: '',
      title: `${entry.display_name || entry.username} entry`,
      updated_at: entry.scored_at || entry.created_at,
      waveform_json: '',
    })
  }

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

  const podiumEntries = entries.slice(0, 3)
  const rankingEntries = entries.slice(3)

  return (
    <div className="relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute -left-24 top-0 h-130 w-130 rounded-full bg-primary/15 blur-[140px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-130 w-130 rounded-full bg-accent/40 blur-[140px]" />

      <motion.div
        className="relative z-10 mx-auto w-full max-w-330 px-4 pb-24 pt-28 md:px-6 lg:px-8"
        variants={staggerContainer}
        initial="hidden"
        animate="show"
      >
        <motion.div variants={fadeInUp}>
          <Button variant="ghost" asChild className="mb-6 gap-2">
            <Link href={beat ? `/challenge/${beat.id}` : '/challenge'}>
              <ArrowLeft className="h-4 w-4" />
              {tc('backToBeat')}
            </Link>
          </Button>
        </motion.div>

        {loading ? (
          <LeaderboardSkeleton />
        ) : error ? (
          <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
            <CardContent className="flex min-h-90 flex-col items-center justify-center gap-4 p-8 text-center">
              <p className="text-muted-foreground">{error}</p>
              <Button className="gap-2" onClick={loadLeaderboard}>
                <RefreshCcw className="h-4 w-4" />
                {tc('tryAgain')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <LeaderboardHero beat={beat} entryCount={entries.length} />
            {entries.length > 0 ? (
              <>
                <WinnersPodium
                  entries={podiumEntries}
                  currentUserId={user?.id}
                  onSelectEntry={setSelectedEntry}
                  onPlayEntry={handlePlayEntry}
                  onVoteEntry={handleVoteEntry}
                  onDeleteEntry={handleDeleteEntry}
                />
                <RankingList
                  entries={rankingEntries}
                  rankOffset={4}
                  currentUserId={user?.id}
                  onSelectEntry={setSelectedEntry}
                  onPlayEntry={handlePlayEntry}
                  onVoteEntry={handleVoteEntry}
                  onDeleteEntry={handleDeleteEntry}
                />
              </>
            ) : (
              <Card className="mt-8 border-border/40 bg-card/70 backdrop-blur-sm">
                <CardContent className="p-8 text-center text-muted-foreground">
                  {t('notFound')}
                </CardContent>
              </Card>
            )}
          </>
        )}
      </motion.div>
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

function LeaderboardSkeleton() {
  return (
    <div className="space-y-8">
      <Card className="border-border/40 bg-card/70">
        <CardContent className="space-y-4 p-8">
          <div className="h-10 w-2/3 animate-pulse rounded-full bg-muted/70" />
          <div className="h-5 w-1/2 animate-pulse rounded-full bg-muted/70" />
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-24 animate-pulse rounded-2xl bg-muted/70" />
            ))}
          </div>
        </CardContent>
      </Card>
      <div className="grid gap-6 md:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-80 animate-pulse rounded-3xl bg-card/70" />
        ))}
      </div>
      <div className="space-y-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-24 animate-pulse rounded-2xl bg-card/70" />
        ))}
      </div>
    </div>
  )
}

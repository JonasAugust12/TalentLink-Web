'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { motion, type Variants } from 'framer-motion'
import { ArrowLeft, Pencil, RefreshCcw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { challengeService } from '@/services/challengeService'
import { useAudioStore } from '@/stores/audioStore'
import { useAuthStore } from '@/stores/authStore'
import type { Beat, BeatLeaderboardEntry } from '@/types/challenge'
import BeatVisualizer from './BeatVisualizer'
import BeatWaveform from './BeatWaveform'
import BeatMetadataPanel from './BeatMetadataPanel'
import TopEntriesList from './TopEntriesList'
import ScoreAnalysisDialog from '@/components/leaderboard/ScoreAnalysisDialog'

interface BeatDetailPageClientProps {
  beatId: string
}

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
}

export default function BeatDetailPageClient({ beatId }: BeatDetailPageClientProps) {
  const t = useTranslations('Challenge.detail')
  const tc = useTranslations('Challenge.common')
  const tt = useTranslations('Challenge.toast')
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const currentBeat = useAudioStore((state) => state.currentBeat)
  const isPlaying = useAudioStore((state) => state.isPlaying)
  const playBeat = useAudioStore((state) => state.playBeat)
  const stop = useAudioStore((state) => state.stop)
  const [beat, setBeat] = useState<Beat | null>(null)
  const [entries, setEntries] = useState<BeatLeaderboardEntry[]>([])
  const [selectedEntry, setSelectedEntry] = useState<BeatLeaderboardEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  const isOwner = Boolean(user?.id && beat?.creator_id && user.id === beat.creator_id)
  const isCurrentBeatPlaying = currentBeat?.id === beat?.id && isPlaying

  const fetchBeatDetail = useMemo(
    () => async () => {
      setLoading(true)
      setError(null)
      try {
        const [beatResponse, leaderboardResponse] = await Promise.all([
          challengeService.getBeat(beatId),
          challengeService.getBeatLeaderboard(beatId, {
            limit: 5,
            offset: 0,
            include_unscored: true,
          }),
        ])
        setBeat(beatResponse)
        setEntries(leaderboardResponse.entries ?? [])
      } catch (err) {
        console.error('Failed to load beat detail', err)
        setBeat(null)
        setEntries([])
        setError(t('loadError'))
      } finally {
        setLoading(false)
      }
    },
    [beatId],
  )

  useEffect(() => {
    fetchBeatDetail()
  }, [fetchBeatDetail])

  const handleDelete = async () => {
    if (!beat) return
    setDeleting(true)
    try {
      await challengeService.deleteBeat(beat.id)
      if (currentBeat?.id === beat.id) stop()
      toast.success(tt('beatDeleteSuccess'))
      router.push('/challenge')
    } catch (err) {
      console.error('Failed to delete beat', err)
      toast.error(tt('beatDeleteError'))
    } finally {
      setDeleting(false)
    }
  }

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

  return (
    <div className="relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute right-0 top-0 h-105 w-105 rounded-full bg-primary/15 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-20 left-0 h-90 w-90 rounded-full bg-accent/40 blur-[120px]" />

      <motion.div
        className="relative z-10 mx-auto w-full max-w-330 px-4 pb-24 pt-28 md:px-6 lg:px-8"
        initial="hidden"
        animate="show"
      >
        <motion.div
          variants={fadeInUp}
          className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <Button variant="ghost" asChild className="gap-2">
            <Link href="/challenge">
              <ArrowLeft className="h-4 w-4" />
              {tc('backToChallenges')}
            </Link>
          </Button>
          {isOwner && beat && (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button variant="outline" className="w-full gap-2 rounded-full sm:w-auto" asChild>
                <Link href={`/challenge/${beat.id}/edit`}>
                  <Pencil className="h-4 w-4" />
                  {t('editBeat')}
                </Link>
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="destructive"
                    className="w-full gap-2 rounded-full sm:w-auto"
                    disabled={deleting}
                  >
                    <Trash2 className="h-4 w-4" />
                    {deleting ? t('deleting') : t('deleteBeat')}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-3xl border-border/40 bg-background/95 backdrop-blur-xl">
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t('deleteTitle')}</AlertDialogTitle>
                    <AlertDialogDescription>{t('deleteDescription')}</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{tc('cancel')}</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>
                      {t('deleteAction')}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        </motion.div>

        {loading ? (
          <BeatDetailSkeleton />
        ) : error || !beat ? (
          <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
            <CardContent className="flex min-h-90 flex-col items-center justify-center gap-4 p-8 text-center">
              <p className="text-muted-foreground">{error ?? t('notFound')}</p>
              <Button className="gap-2" onClick={fetchBeatDetail}>
                <RefreshCcw className="h-4 w-4" />
                {tc('tryAgain')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-8 lg:col-span-7">
              <BeatVisualizer
                beat={beat}
                isPlaying={isCurrentBeatPlaying}
                onPlayToggle={() => playBeat(beat)}
              />
              <BeatWaveform duration={beat.duration_seconds} />
            </div>

            <div className="space-y-8 lg:col-span-5">
              <BeatMetadataPanel beat={beat} />
              <TopEntriesList
                entries={entries}
                beatId={beat.id}
                currentUserId={user?.id}
                onSelectEntry={setSelectedEntry}
                onPlayEntry={handlePlayEntry}
                onVoteEntry={handleVoteEntry}
                onDeleteEntry={handleDeleteEntry}
              />
            </div>
          </div>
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

function BeatDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-7">
        <div className="aspect-square animate-pulse rounded-3xl border border-border/40 bg-card/70 md:aspect-4/3" />
        <Card className="border-border/40 bg-card/70">
          <CardContent className="space-y-4 p-6">
            <div className="h-4 w-32 animate-pulse rounded-full bg-muted/70" />
            <div className="h-20 animate-pulse rounded-2xl bg-muted/70" />
          </CardContent>
        </Card>
      </div>
      <div className="space-y-8 lg:col-span-5">
        <Card className="border-border/40 bg-card/70">
          <CardContent className="space-y-6 p-6 md:p-8">
            <div className="h-10 w-3/4 animate-pulse rounded-full bg-muted/70" />
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 animate-pulse rounded-full bg-muted/70" />
              <div className="h-5 w-32 animate-pulse rounded-full bg-muted/70" />
            </div>
            <div className="h-20 animate-pulse rounded-2xl bg-muted/70" />
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="h-20 animate-pulse rounded-2xl bg-muted/70" />
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="border-border/40 bg-card/70">
          <CardContent className="space-y-3 p-4">
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-16 animate-pulse rounded-xl bg-muted/70" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

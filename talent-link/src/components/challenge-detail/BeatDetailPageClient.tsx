'use client'

import Link from 'next/link'
import { useState } from 'react'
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
import BeatVisualizer from './BeatVisualizer'
import BeatWaveform from './BeatWaveform'
import BeatMetadataPanel from './BeatMetadataPanel'
import TopEntriesList from './TopEntriesList'
import ScoreAnalysisDialog from '@/components/leaderboard/ScoreAnalysisDialog'
import { LEADERBOARD_PREVIEW_LIMIT } from '@/components/leaderboard/leaderboardHelpers'
import { useBeatLeaderboard } from '@/components/leaderboard/useBeatLeaderboard'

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
  const currentBeat = useAudioStore((state) => state.currentBeat)
  const isPlaying = useAudioStore((state) => state.isPlaying)
  const playBeat = useAudioStore((state) => state.playBeat)
  const stop = useAudioStore((state) => state.stop)
  const [deleting, setDeleting] = useState(false)
  const leaderboard = useBeatLeaderboard({
    beatId,
    limit: LEADERBOARD_PREVIEW_LIMIT,
    loadError: t('loadError'),
    toastMessages: {
      entryDeleteError: tt('entryDeleteError'),
      entryDeleteSuccess: tt('entryDeleteSuccess'),
      voteError: tt('voteError'),
      voteSuccess: tt('voteSuccess'),
    },
  })

  const beat = leaderboard.beat
  const isOwner = Boolean(
    leaderboard.currentUserId && beat?.creator_id && leaderboard.currentUserId === beat.creator_id,
  )
  const isCurrentBeatPlaying = currentBeat?.id === beat?.id && isPlaying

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

        {leaderboard.loading ? (
          <BeatDetailSkeleton />
        ) : leaderboard.error || !beat ? (
          <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
            <CardContent className="flex min-h-90 flex-col items-center justify-center gap-4 p-8 text-center">
              <p className="text-muted-foreground">{leaderboard.error ?? t('notFound')}</p>
              <Button className="gap-2" onClick={leaderboard.loadLeaderboard}>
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
                entries={leaderboard.entries}
                beatId={beat.id}
                currentUserId={leaderboard.currentUserId}
                onSelectEntry={leaderboard.setSelectedEntry}
                onPlayEntry={leaderboard.handlePlayEntry}
                onVoteEntry={leaderboard.handleVoteEntry}
                onDeleteEntry={leaderboard.handleDeleteEntry}
              />
            </div>
          </div>
        )}
      </motion.div>
      <ScoreAnalysisDialog
        entry={leaderboard.selectedEntry}
        currentUserId={leaderboard.currentUserId}
        open={Boolean(leaderboard.selectedEntry)}
        onOpenChange={(open) => {
          if (!open) leaderboard.setSelectedEntry(null)
        }}
        onVoteEntry={leaderboard.handleVoteEntry}
        onDeleteEntry={leaderboard.handleDeleteEntry}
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

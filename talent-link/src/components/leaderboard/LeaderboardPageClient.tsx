'use client'

import Link from 'next/link'
import { motion, type Variants } from 'framer-motion'
import { useTranslations } from 'next-intl'
import { ArrowLeft, RefreshCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import LeaderboardHero from './LeaderboardHero'
import WinnersPodium from './WinnersPodium'
import RankingList from './RankingList'
import ScoreAnalysisDialog from './ScoreAnalysisDialog'
import { getLeaderboardSlices, LEADERBOARD_PAGE_LIMIT } from './leaderboardHelpers'
import { useBeatLeaderboard } from './useBeatLeaderboard'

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
  const leaderboard = useBeatLeaderboard({
    beatId,
    limit: LEADERBOARD_PAGE_LIMIT,
    loadError: t('loadError'),
    toastMessages: {
      entryDeleteError: tt('entryDeleteError'),
      entryDeleteSuccess: tt('entryDeleteSuccess'),
      voteError: tt('voteError'),
      voteSuccess: tt('voteSuccess'),
    },
  })
  const { podiumEntries, rankingEntries } = getLeaderboardSlices(leaderboard.entries)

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
            <Link href={leaderboard.beat ? `/challenge/${leaderboard.beat.id}` : '/challenge'}>
              <ArrowLeft className="h-4 w-4" />
              {tc('backToBeat')}
            </Link>
          </Button>
        </motion.div>

        {leaderboard.loading ? (
          <LeaderboardSkeleton />
        ) : leaderboard.error ? (
          <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
            <CardContent className="flex min-h-90 flex-col items-center justify-center gap-4 p-8 text-center">
              <p className="text-muted-foreground">{leaderboard.error}</p>
              <Button className="gap-2" onClick={leaderboard.loadLeaderboard}>
                <RefreshCcw className="h-4 w-4" />
                {tc('tryAgain')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <LeaderboardHero beat={leaderboard.beat} entryCount={leaderboard.entries.length} />
            {leaderboard.entries.length > 0 ? (
              <>
                <WinnersPodium
                  entries={podiumEntries}
                  currentUserId={leaderboard.currentUserId}
                  onSelectEntry={leaderboard.setSelectedEntry}
                  onPlayEntry={leaderboard.handlePlayEntry}
                  onVoteEntry={leaderboard.handleVoteEntry}
                  onDeleteEntry={leaderboard.handleDeleteEntry}
                />
                <RankingList
                  entries={rankingEntries}
                  rankOffset={4}
                  currentUserId={leaderboard.currentUserId}
                  onSelectEntry={leaderboard.setSelectedEntry}
                  onPlayEntry={leaderboard.handlePlayEntry}
                  onVoteEntry={leaderboard.handleVoteEntry}
                  onDeleteEntry={leaderboard.handleDeleteEntry}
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

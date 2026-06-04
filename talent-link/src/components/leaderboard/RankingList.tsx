import { useTranslations } from 'next-intl'
import RankingRow from './RankingRow'
import type { BeatLeaderboardEntry } from '@/types/challenge'

interface RankingListProps {
  entries: BeatLeaderboardEntry[]
  rankOffset: number
  currentUserId?: string
  onSelectEntry: (entry: BeatLeaderboardEntry) => void
  onPlayEntry: (entry: BeatLeaderboardEntry) => void
  onVoteEntry: (entry: BeatLeaderboardEntry) => void
  onDeleteEntry: (entry: BeatLeaderboardEntry) => void
}

export default function RankingList({
  entries,
  rankOffset,
  currentUserId,
  onSelectEntry,
  onPlayEntry,
  onVoteEntry,
  onDeleteEntry,
}: RankingListProps) {
  const t = useTranslations('Challenge.leaderboard')

  if (entries.length === 0) return null

  return (
    <section className="mx-auto max-w-5xl space-y-4">
      <div className="hidden items-center justify-between px-8 text-xs font-bold uppercase tracking-widest text-muted-foreground md:flex">
        <div className="flex items-center gap-12">
          <span className="w-10">#</span>
          <span>{t('creator')}</span>
        </div>
        <div className="flex items-center gap-24">
          <span>{t('votes')}</span>
          <span>{t('score')}</span>
          <span>{t('action')}</span>
        </div>
      </div>
      {entries.map((entry, index) => (
        <RankingRow
          key={entry.id}
          entry={entry}
          rank={rankOffset + index}
          currentUserId={currentUserId}
          onSelectEntry={onSelectEntry}
          onPlayEntry={onPlayEntry}
          onVoteEntry={onVoteEntry}
          onDeleteEntry={onDeleteEntry}
        />
      ))}
    </section>
  )
}

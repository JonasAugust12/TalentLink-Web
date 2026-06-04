import PodiumCard from './PodiumCard'
import type { BeatLeaderboardEntry } from '@/types/challenge'

interface WinnersPodiumProps {
  entries: BeatLeaderboardEntry[]
  currentUserId?: string
  onSelectEntry: (entry: BeatLeaderboardEntry) => void
  onPlayEntry: (entry: BeatLeaderboardEntry) => void
  onVoteEntry: (entry: BeatLeaderboardEntry) => void
  onDeleteEntry: (entry: BeatLeaderboardEntry) => void
}

export default function WinnersPodium({
  entries,
  currentUserId,
  onSelectEntry,
  onPlayEntry,
  onVoteEntry,
  onDeleteEntry,
}: WinnersPodiumProps) {
  const orderedEntries = [entries[1], entries[0], entries[2]].filter(Boolean)

  return (
    <section className="mb-14 grid grid-cols-1 gap-6 md:grid-cols-3 md:items-center">
      {orderedEntries.map((entry) => {
        const rank = entries.findIndex((item) => item.id === entry.id) + 1
        return (
          <PodiumCard
            key={entry.id}
            entry={entry}
            rank={rank}
            currentUserId={currentUserId}
            onSelectEntry={onSelectEntry}
            onPlayEntry={onPlayEntry}
            onVoteEntry={onVoteEntry}
            onDeleteEntry={onDeleteEntry}
          />
        )
      })}
    </section>
  )
}

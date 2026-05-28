import { useTranslations } from 'next-intl'
import type { BeatLeaderboardEntry } from '@/types/challenge'
import MyEntryCard from './MyEntryCard'

interface MyEntriesGridProps {
  entries: BeatLeaderboardEntry[]
  onSelectEntry: (entry: BeatLeaderboardEntry) => void
}

export default function MyEntriesGrid({ entries, onSelectEntry }: MyEntriesGridProps) {
  const t = useTranslations('Challenge.my')

  if (entries.length === 0) {
    return (
      <div className="pt-6">
        <div className="rounded-2xl border border-border/40 bg-background/60 p-8 text-center text-muted-foreground">
          {t('emptyEntriesTitle')}
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 pt-6 lg:grid-cols-2">
      {entries.map((entry) => (
        <MyEntryCard key={entry.id} entry={entry} onSelectEntry={onSelectEntry} />
      ))}
    </div>
  )
}

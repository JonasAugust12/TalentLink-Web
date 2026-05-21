import { useTranslations } from 'next-intl'
import type { Beat } from '@/types/challenge'
import SavedChallengeRow from './SavedChallengeRow'

interface SavedChallengesListProps {
  challenges: Beat[]
}

export default function SavedChallengesList({ challenges }: SavedChallengesListProps) {
  const t = useTranslations('Challenge.my')

  if (challenges.length === 0) {
    return (
      <div className="pt-6">
        <div className="rounded-2xl border border-border/40 bg-background/60 p-8 text-center text-muted-foreground">
          {t('emptyChallengesTitle')}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 pt-6">
      {challenges.map((challenge) => (
        <SavedChallengeRow key={challenge.id} challenge={challenge} />
      ))}
    </div>
  )
}

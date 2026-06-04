import { Trophy, Users } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { Beat } from '@/types/challenge'

interface LeaderboardHeroProps {
  beat: Beat | null
  entryCount: number
}

export default function LeaderboardHero({ beat, entryCount }: LeaderboardHeroProps) {
  const t = useTranslations('Challenge.leaderboard')

  return (
    <section className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <Badge className="gap-2 rounded-full bg-primary/10 px-3 py-1 text-primary hover:bg-primary/15">
            <Trophy className="h-4 w-4" />
            {t('badge')}
          </Badge>
          {beat?.genre && <span className="text-sm text-muted-foreground">{beat.genre}</span>}
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-6xl">
          {beat?.title ?? t('title')}
        </h1>
        {beat?.description && (
          <p className="mt-4 max-w-2xl text-muted-foreground md:text-lg">{beat.description}</p>
        )}
      </div>

      <Card className="w-full border-border/40 bg-card/70 backdrop-blur-sm md:w-auto">
        <CardContent className="flex items-center justify-between gap-6 p-6 md:min-w-64">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {t('entries', { count: entryCount })}
            </p>
            <p className="mt-1 text-3xl font-bold text-primary">{entryCount}</p>
          </div>
          <div className="rounded-2xl bg-primary/10 p-4 text-primary">
            <Users className="h-8 w-8" />
          </div>
        </CardContent>
      </Card>
    </section>
  )
}

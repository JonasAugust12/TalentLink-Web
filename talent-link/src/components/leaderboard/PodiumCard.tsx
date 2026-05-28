import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Play, ThumbsUp, Trash2, Trophy } from 'lucide-react'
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
import type { BeatLeaderboardEntry } from '@/types/challenge'

interface PodiumCardProps {
  entry: BeatLeaderboardEntry
  rank: number
  currentUserId?: string
  onSelectEntry: (entry: BeatLeaderboardEntry) => void
  onPlayEntry: (entry: BeatLeaderboardEntry) => void
  onVoteEntry: (entry: BeatLeaderboardEntry) => void
  onDeleteEntry: (entry: BeatLeaderboardEntry) => void
}

const DEFAULT_AVATAR = '/images/artist/default-avatar.jpeg'

const rankStyles: Record<number, { ring: string; badge: string; order: string; scale: string }> = {
  1: {
    ring: 'border-yellow-500 shadow-yellow-500/20',
    badge: 'bg-yellow-500 text-background',
    order: 'order-1 md:order-2',
    scale: 'md:scale-110',
  },
  2: {
    ring: 'border-slate-300 shadow-slate-300/15',
    badge: 'bg-slate-300 text-background',
    order: 'order-2 md:order-1',
    scale: '',
  },
  3: {
    ring: 'border-orange-500 shadow-orange-500/15',
    badge: 'bg-orange-500 text-background',
    order: 'order-3',
    scale: '',
  },
}

export default function PodiumCard({
  entry,
  rank,
  currentUserId,
  onSelectEntry,
  onPlayEntry,
  onVoteEntry,
  onDeleteEntry,
}: PodiumCardProps) {
  const t = useTranslations('Challenge.leaderboard')
  const ts = useTranslations('Challenge.scoreDialog')
  const tc = useTranslations('Challenge.common')
  const style = rankStyles[rank]
  const isWinner = rank === 1
  const profileHref = entry.username ? `/profile/${entry.username}` : undefined
  const canDelete = currentUserId === entry.user_id

  return (
    <Card
      className={`${style.order} ${style.scale} relative cursor-pointer overflow-hidden border-border/40 bg-card/70 backdrop-blur-sm transition-all hover:-translate-y-1 hover:shadow-lg`}
      onClick={() => onSelectEntry(entry)}
    >
      <CardContent className="flex flex-col items-center p-8 text-center md:p-10">
        {isWinner && <Trophy className="absolute right-5 top-5 h-7 w-7 text-yellow-500" />}
        <div className="relative mb-6">
          <div
            className={`rounded-full border-4 p-1 shadow-2xl ${style.ring} ${isWinner ? 'h-32 w-32' : 'h-24 w-24'}`}
          >
            {profileHref ? (
              <Link href={profileHref} onClick={(event) => event.stopPropagation()}>
                <Image
                  src={entry.avatar_url || DEFAULT_AVATAR}
                  alt={entry.display_name || entry.username}
                  width={128}
                  height={128}
                  className="h-full w-full rounded-full object-cover"
                />
              </Link>
            ) : (
              <Image
                src={entry.avatar_url || DEFAULT_AVATAR}
                alt={entry.display_name || entry.username}
                width={128}
                height={128}
                className="h-full w-full rounded-full object-cover"
              />
            )}
          </div>
          <div
            className={`absolute -bottom-2 -right-2 flex items-center justify-center rounded-full font-bold ${style.badge} ${
              isWinner ? 'h-12 w-12 text-xl' : 'h-10 w-10 text-lg'
            }`}
          >
            {rank}
          </div>
        </div>

        {profileHref ? (
          <Link
            href={profileHref}
            className={`${isWinner ? 'text-2xl' : 'text-xl'} font-bold text-foreground hover:underline`}
            onClick={(event) => event.stopPropagation()}
          >
            {entry.display_name || entry.username}
          </Link>
        ) : (
          <h3 className={`${isWinner ? 'text-2xl' : 'text-xl'} font-bold text-foreground`}>
            {entry.display_name || entry.username}
          </h3>
        )}
        <p className="mt-1 text-sm text-muted-foreground">
          {tc('votes')}: {entry.vote_count} • {entry.scoring_status}
        </p>
        <p className="mt-4 text-4xl font-black text-primary">{entry.total_score}</p>

        <div className="my-7 flex w-full items-center gap-3 text-primary/70">
          <span className="h-px flex-1 bg-current" />
          <Trophy className="h-5 w-5" />
          <span className="h-px flex-1 bg-current" />
        </div>

        <div className="flex w-full flex-col gap-3">
          <Button
            className="w-full gap-2 rounded-xl"
            variant={isWinner ? 'default' : 'outline'}
            disabled={!entry.audio_url}
            onClick={(event) => {
              event.stopPropagation()
              onPlayEntry(entry)
            }}
          >
            <Play className="h-4 w-4 fill-current" />
            {t('playEntry')}
          </Button>
          <Button
            className="w-full gap-2 rounded-xl"
            variant="outline"
            onClick={(event) => {
              event.stopPropagation()
              onVoteEntry(entry)
            }}
          >
            <ThumbsUp className="h-4 w-4" />
            {t('vote')}
          </Button>
          {canDelete && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  className="w-full gap-2 rounded-xl"
                  variant="destructive"
                  onClick={(event) => event.stopPropagation()}
                >
                  <Trash2 className="h-4 w-4" />
                  {ts('deleteEntry')}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-3xl border-border/40 bg-background/95 backdrop-blur-xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>{ts('deleteTitle')}</AlertDialogTitle>
                  <AlertDialogDescription>{ts('deleteDescription')}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{tc('cancel')}</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onDeleteEntry(entry)}>
                    {tc('delete')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

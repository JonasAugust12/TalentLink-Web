import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Play, ThumbsUp, Trash2 } from 'lucide-react'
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

interface RankingRowProps {
  entry: BeatLeaderboardEntry
  rank: number
  currentUserId?: string
  onSelectEntry: (entry: BeatLeaderboardEntry) => void
  onPlayEntry: (entry: BeatLeaderboardEntry) => void
  onVoteEntry: (entry: BeatLeaderboardEntry) => void
  onDeleteEntry: (entry: BeatLeaderboardEntry) => void
}

const DEFAULT_AVATAR = '/images/artist/default-avatar.jpeg'

export default function RankingRow({
  entry,
  rank,
  currentUserId,
  onSelectEntry,
  onPlayEntry,
  onVoteEntry,
  onDeleteEntry,
}: RankingRowProps) {
  const t = useTranslations('Challenge.leaderboard')
  const ts = useTranslations('Challenge.scoreDialog')
  const tc = useTranslations('Challenge.common')
  const profileHref = entry.username ? `/profile/${entry.username}` : undefined
  const canDelete = currentUserId === entry.user_id
  return (
    <Card
      className="group cursor-pointer border-border/40 bg-card/70 backdrop-blur-sm transition-all hover:border-primary/30 hover:bg-card"
      onClick={() => onSelectEntry(entry)}
    >
      <CardContent className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex items-center gap-5 md:gap-10">
          <span className="w-10 text-2xl font-bold text-muted-foreground transition-colors group-hover:text-primary">
            {String(rank).padStart(2, '0')}
          </span>
          <div className="flex min-w-0 items-center gap-4">
            {profileHref ? (
              <Link
                href={profileHref}
                className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted"
                onClick={(event) => event.stopPropagation()}
              >
                <Image
                  src={entry.avatar_url || DEFAULT_AVATAR}
                  alt={entry.display_name || entry.username}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </Link>
            ) : (
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                <Image
                  src={entry.avatar_url || DEFAULT_AVATAR}
                  alt={entry.display_name || entry.username}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
            )}
            <div className="min-w-0">
              {profileHref ? (
                <Link
                  href={profileHref}
                  className="block truncate font-bold text-foreground hover:underline"
                  onClick={(event) => event.stopPropagation()}
                >
                  {entry.display_name || entry.username}
                </Link>
              ) : (
                <p className="truncate font-bold text-foreground">
                  {entry.display_name || entry.username}
                </p>
              )}
              <p className="truncate text-sm text-muted-foreground">{entry.scoring_status}</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 md:gap-10">
          <div className="hidden text-right md:block">
            <p className="font-bold text-foreground">{entry.vote_count}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {t('votes')}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-primary">{entry.total_score}</p>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-primary/70">
              {t('score')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="icon"
              variant="outline"
              className="rounded-full hover:text-primary"
              onClick={(event) => {
                event.stopPropagation()
                onVoteEntry(entry)
              }}
            >
              <ThumbsUp className="h-4 w-4" />
            </Button>
            {canDelete && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    size="icon"
                    variant="outline"
                    className="rounded-full hover:text-destructive"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <Trash2 className="h-4 w-4" />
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
            <Button
              size="icon"
              variant="ghost"
              className="rounded-full bg-muted/60"
              disabled={!entry.audio_url}
              onClick={(event) => {
                event.stopPropagation()
                onPlayEntry(entry)
              }}
            >
              <Play className="h-4 w-4 fill-current" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

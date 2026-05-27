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

interface TopEntriesListProps {
  entries: BeatLeaderboardEntry[]
  beatId: string
  currentUserId?: string
  onSelectEntry: (entry: BeatLeaderboardEntry) => void
  onPlayEntry: (entry: BeatLeaderboardEntry) => void
  onVoteEntry: (entry: BeatLeaderboardEntry) => void
  onDeleteEntry: (entry: BeatLeaderboardEntry) => void
}

const DEFAULT_AVATAR = '/images/artist/default-avatar.jpeg'

export default function TopEntriesList({
  entries,
  beatId,
  currentUserId,
  onSelectEntry,
  onPlayEntry,
  onVoteEntry,
  onDeleteEntry,
}: TopEntriesListProps) {
  const t = useTranslations('Challenge.detail')
  const tc = useTranslations('Challenge.common')
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-foreground">{t('topEntries')}</h2>
        <Button variant="link" className="px-0 text-primary" asChild>
          <Link href={`/challenge/${beatId}/leaderboard`}>{t('viewAll')}</Link>
        </Button>
      </div>

      {entries.length > 0 ? (
        <div className="space-y-3">
          {entries.map((entry, index) => {
            const rank = index + 1
            const profileHref = entry.username ? `/profile/${entry.username}` : undefined
            const canDelete = currentUserId === entry.user_id
            return (
              <Card
                key={entry.id}
                className="group cursor-pointer border-border/40 bg-card/70 backdrop-blur-sm transition-all hover:border-primary/30 hover:bg-card"
                onClick={() => onSelectEntry(entry)}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  {profileHref ? (
                    <Link
                      href={profileHref}
                      className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted"
                    >
                      <Image
                        src={entry.avatar_url || DEFAULT_AVATAR}
                        alt={entry.display_name || entry.username}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                      {entry.audio_url && (
                        <div className="absolute inset-0 flex items-center justify-center bg-background/50 opacity-0 transition-opacity group-hover:opacity-100">
                          <Play className="h-4 w-4 fill-current text-foreground" />
                        </div>
                      )}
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
                      {entry.audio_url && (
                        <div className="absolute inset-0 flex items-center justify-center bg-background/50 opacity-0 transition-opacity group-hover:opacity-100">
                          <Play className="h-4 w-4 fill-current text-foreground" />
                        </div>
                      )}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    {profileHref ? (
                      <Link
                        href={profileHref}
                        className="block truncate font-semibold text-foreground hover:underline"
                      >
                        {entry.display_name || entry.username}
                      </Link>
                    ) : (
                      <p className="truncate font-semibold text-foreground">
                        {entry.display_name || entry.username}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {entry.scoring_status === 'scored'
                        ? t('scorePrefix', { score: entry.total_score ?? 0 })
                        : entry.scoring_status}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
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
                            <AlertDialogTitle>{t('deleteTitle')}</AlertDialogTitle>
                            <AlertDialogDescription>
                              {t('deleteDescription')}
                            </AlertDialogDescription>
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
                    <div
                      className={`flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold ${
                        rank === 1 ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {rank <= 3 && <Trophy className="h-3.5 w-3.5" />}#{rank}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
          <CardContent className="p-6 text-center text-muted-foreground">
            {t('noEntries')}
          </CardContent>
        </Card>
      )}
    </section>
  )
}

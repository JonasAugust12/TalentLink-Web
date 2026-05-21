import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { BarChart3, CalendarClock, Heart, Play, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAudioStore } from '@/stores/audioStore'
import type { Beat, BeatLeaderboardEntry } from '@/types/challenge'

interface MyEntryCardProps {
  entry: BeatLeaderboardEntry
  onSelectEntry: (entry: BeatLeaderboardEntry) => void
}

const bars = [32, 58, 42, 76, 24, 54, 36, 68]

function formatScore(value?: number) {
  if (value === undefined || value === null || !Number.isFinite(value)) return '--'
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString('en-US')
}

export default function MyEntryCard({ entry, onSelectEntry }: MyEntryCardProps) {
  const t = useTranslations('Challenge.my')
  const playBeat = useAudioStore((state) => state.playBeat)
  const isScored = entry.scoring_status === 'scored'
  const score = entry.normalized_score ?? entry.total_score
  const profileHref = entry.username ? `/profile/${entry.username}` : undefined

  const handlePlayEntry = () => {
    if (!entry.audio_url) return
    const entryTrack: Beat = {
      id: entry.id,
      audio_url: entry.audio_url,
      bpm: 0,
      cover_image_url: entry.avatar_url || '',
      created_at: entry.created_at,
      creator_avatar_url: entry.avatar_url,
      creator_id: entry.user_id,
      creator_username: entry.username,
      description: entry.explanation || '',
      duration_seconds: 0,
      entry_count: 0,
      genre: entry.scoring_status,
      is_active: true,
      key_signature: '',
      title: `${entry.display_name || entry.username} entry`,
      updated_at: entry.scored_at || entry.created_at,
      waveform_json: '',
    }
    playBeat(entryTrack)
  }

  return (
    <Card
      className="group cursor-pointer overflow-hidden border-border/40 bg-background/60 backdrop-blur-sm transition-all hover:-translate-y-1 hover:bg-card/90"
      onClick={() => onSelectEntry(entry)}
    >
      <div className="relative h-48 overflow-hidden bg-muted/50">
        <div className="absolute inset-0 bg-linear-to-br from-primary/20 via-accent/20 to-background" />
        <div className="absolute inset-x-6 top-1/2 flex h-20 -translate-y-1/2 items-end justify-center gap-3">
          {bars.map((height, index) => (
            <span
              key={index}
              className="w-2 rounded-full bg-primary/70 shadow-lg shadow-primary/20 transition-transform group-hover:scale-y-110"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
        <Badge
          className={`absolute right-4 top-4 gap-2 rounded-full px-3 py-1 ${
            isScored
              ? 'bg-primary/15 text-primary hover:bg-primary/20'
              : 'bg-muted/80 text-muted-foreground hover:bg-muted'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${isScored ? 'bg-primary' : 'animate-pulse bg-muted-foreground'}`}
          />
          {entry.scoring_status}
        </Badge>
      </div>

      <CardContent className="p-6">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            {profileHref ? (
              <Link
                href={profileHref}
                className="block truncate text-2xl font-bold text-foreground hover:underline"
                onClick={(event) => event.stopPropagation()}
              >
                {entry.display_name || entry.username}
              </Link>
            ) : (
              <h3 className="truncate text-2xl font-bold text-foreground">
                {entry.display_name || entry.username}
              </h3>
            )}
            <p className="mt-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <CalendarClock className="h-3.5 w-3.5" />
              {formatDate(entry.created_at)}
            </p>
          </div>
          <div className="text-right">
            <p
              className={`text-3xl font-black ${isScored ? 'text-primary' : 'text-muted-foreground'}`}
            >
              {formatScore(score)}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              AI score
            </p>
          </div>
        </div>

        {entry.audio_url ? (
          <div className="mb-6 flex h-12 items-end gap-3">
            <div className="relative h-full flex-1 overflow-hidden rounded-full bg-muted/60">
              <div className="absolute inset-y-0 left-0 w-2/3 bg-linear-to-r from-primary to-accent shadow-lg shadow-primary/20" />
              <div className="relative z-10 flex h-full items-center justify-around px-3">
                {bars.map((height, index) => (
                  <span
                    key={index}
                    className="w-1 rounded-full bg-background/60"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>
            <Button
              size="icon"
              className="h-11 w-11 rounded-full shadow-lg shadow-primary/20"
              onClick={(event) => {
                event.stopPropagation()
                handlePlayEntry()
              }}
            >
              <Play className="h-5 w-5 fill-current" />
            </Button>
          </div>
        ) : (
          <div className="mb-6 flex h-12 items-center justify-center rounded-xl border border-dashed border-border/60 bg-muted/40">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <Sparkles className="h-4 w-4 animate-pulse" />
              {isScored ? t('scoreReady') : t('analyzing')}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-border/40 pt-4">
          <span className="flex items-center gap-1 text-sm font-semibold text-muted-foreground">
            <Heart className="h-4 w-4" />
            {entry.vote_count}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-primary"
            onClick={(event) => {
              event.stopPropagation()
              onSelectEntry(entry)
            }}
          >
            <BarChart3 className="h-4 w-4" />
            {isScored ? t('viewScore') : t('viewStatus')}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

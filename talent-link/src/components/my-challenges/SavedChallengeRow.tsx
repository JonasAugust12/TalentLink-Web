import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { Mic, Music2, Pencil, Play, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAudioStore } from '@/stores/audioStore'
import type { Beat } from '@/types/challenge'

interface SavedChallengeRowProps {
  challenge: Beat
}

const DEFAULT_COVER = '/web-app-manifest-192x192.png'

export default function SavedChallengeRow({ challenge }: SavedChallengeRowProps) {
  const t = useTranslations('Challenge.my')
  const tc = useTranslations('Challenge.common')
  const playBeat = useAudioStore((state) => state.playBeat)

  return (
    <div className="group flex flex-col gap-4 rounded-2xl border border-border/40 bg-background/60 p-4 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:bg-card/90 sm:flex-row sm:items-center">
      <Link href={`/challenge/${challenge.id}`} className="flex min-w-0 flex-1 items-center gap-4">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-muted">
          <Image
            src={challenge.cover_image_url || DEFAULT_COVER}
            alt={challenge.title}
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-lg font-bold text-foreground group-hover:text-primary">
              {challenge.title}
            </h3>
            {challenge.is_active && (
              <Badge className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] uppercase text-primary hover:bg-primary/15">
                {tc('active')}
              </Badge>
            )}
            {challenge.genre && (
              <Badge className="rounded-md bg-muted px-2 py-0.5 text-[10px] uppercase text-muted-foreground hover:bg-muted">
                {challenge.genre}
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {challenge.bpm} BPM{challenge.key_signature ? ` • ${challenge.key_signature}` : ''}
          </p>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-4 sm:justify-end">
        <div className="text-left sm:text-right">
          <p className="flex items-center gap-1 text-sm font-bold uppercase text-primary sm:justify-end">
            <Users className="h-4 w-4" />
            {tc('entries', { count: challenge.entry_count })}
          </p>
          <p className="mt-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:justify-end">
            <Music2 className="h-3.5 w-3.5" />
            {t('myBeat')}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 rounded-xl sm:w-auto"
            disabled={!challenge.audio_url}
            onClick={() => playBeat(challenge)}
          >
            <Play className="h-4 w-4" />
            {t('play')}
          </Button>
          <Button asChild variant="outline" className="w-full gap-2 rounded-xl sm:w-auto">
            <Link href={`/challenge/${challenge.id}/edit`}>
              <Pencil className="h-4 w-4" />
              {t('edit')}
            </Link>
          </Button>
          <Button asChild className="w-full gap-2 rounded-xl sm:w-auto">
            <Link href={`/challenge/${challenge.id}/record`}>
              <Mic className="h-4 w-4" />
              {t('record')}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}

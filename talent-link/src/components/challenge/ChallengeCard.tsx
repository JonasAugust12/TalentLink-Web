'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, Loader2, Pause, Play, Users } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAudioStore } from '@/stores/audioStore'
import type { Beat } from '@/types/challenge'
import ChallengeWaveform from './ChallengeWaveform'

const DEFAULT_AVATAR = '/images/artist/default-avatar.jpeg'
const DEFAULT_COVER = '/web-app-manifest-192x192.png'

interface ChallengeCardProps {
  beat: Beat
}

export default function ChallengeCard({ beat }: ChallengeCardProps) {
  const tc = useTranslations('Challenge.common')
  const currentBeat = useAudioStore((state) => state.currentBeat)
  const isPlaying = useAudioStore((state) => state.isPlaying)
  const isLoading = useAudioStore((state) => state.isLoading)
  const playBeat = useAudioStore((state) => state.playBeat)
  const isCurrentBeat = currentBeat?.id === beat.id

  const handlePlay = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()
    playBeat(beat)
  }

  return (
    <Card className="group overflow-hidden border-border/40 bg-card/70 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
      <CardContent className="p-4">
        <Link href={`/challenge/${beat.id}`} className="block">
          <div className="relative mb-4 aspect-square overflow-hidden rounded-2xl bg-muted">
            <Image
              src={beat.cover_image_url || DEFAULT_COVER}
              alt={beat.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-background/45 opacity-0 transition-opacity group-hover:opacity-100">
              <Button
                type="button"
                size="icon"
                className="h-14 w-14 rounded-full shadow-lg shadow-primary/20"
                onClick={handlePlay}
                disabled={!beat.audio_url || (isCurrentBeat && isLoading)}
              >
                {isCurrentBeat && isLoading ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : isCurrentBeat && isPlaying ? (
                  <Pause className="h-6 w-6 fill-current" />
                ) : (
                  <Play className="h-6 w-6 fill-current" />
                )}
              </Button>
            </div>
            <div className="absolute bottom-3 left-3 flex flex-wrap gap-2">
              {beat.genre && (
                <Badge className="bg-background/80 text-foreground backdrop-blur-md">
                  {beat.genre}
                </Badge>
              )}
              <Badge className="bg-background/80 text-foreground backdrop-blur-md">
                {beat.bpm} BPM
              </Badge>
            </div>
          </div>
        </Link>

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <Link href={`/challenge/${beat.id}`} className="block">
              <h3 className="line-clamp-1 text-xl font-semibold transition-colors group-hover:text-primary">
                {beat.title}
              </h3>
            </Link>
            <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <Link href={`/profile/${beat.creator_username}`} className="shrink-0">
                <Image
                  src={beat.creator_avatar_url || DEFAULT_AVATAR}
                  alt={beat.creator_username}
                  width={28}
                  height={28}
                  className="rounded-full border border-border/60 object-cover"
                />
              </Link>
              <span>
                {tc('by')}{' '}
                <Link
                  href={`/profile/${beat.creator_username}`}
                  className="font-medium text-foreground hover:underline"
                >
                  {beat.creator_username}
                </Link>
              </span>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="shrink-0 hover:text-primary">
            <Heart className="h-5 w-5" />
          </Button>
        </div>

        <div className="mt-4 flex items-end justify-between gap-4">
          <ChallengeWaveform />
          <div className="text-right text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {tc('entries', { count: beat.entry_count })}
            </div>
            <p className="mt-1">{beat.key_signature}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

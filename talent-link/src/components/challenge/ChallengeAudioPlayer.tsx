'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Pause, Play, Volume2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { useAudioStore } from '@/stores/audioStore'

const DEFAULT_AVATAR = '/images/artist/default-avatar.jpeg'
const DEFAULT_COVER = '/web-app-manifest-192x192.png'

const formatTime = (value: number) => {
  if (!Number.isFinite(value)) return '0:00'
  const minutes = Math.floor(value / 60)
  const seconds = Math.floor(value % 60)
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export default function ChallengeAudioPlayer() {
  const currentBeat = useAudioStore((state) => state.currentBeat)
  const isPlaying = useAudioStore((state) => state.isPlaying)
  const isLoading = useAudioStore((state) => state.isLoading)
  const progress = useAudioStore((state) => state.progress)
  const duration = useAudioStore((state) => state.duration)
  const volume = useAudioStore((state) => state.volume)
  const togglePlay = useAudioStore((state) => state.togglePlay)
  const seek = useAudioStore((state) => state.seek)
  const setVolume = useAudioStore((state) => state.setVolume)
  const closePlayer = useAudioStore((state) => state.closePlayer)

  if (!currentBeat) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border/40 bg-card/80 px-4 py-3 shadow-[0_-18px_50px_rgba(0,0,0,0.35)] backdrop-blur-2xl md:px-8">
      <div className="mx-auto grid w-full max-w-330 grid-cols-1 items-center gap-4 md:grid-cols-[1fr_1.5fr_1fr]">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border/50 bg-muted">
            <Image
              src={currentBeat.cover_image_url || DEFAULT_COVER}
              alt={currentBeat.title}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-foreground">{currentBeat.title}</p>
            <Link
              href={`/profile/${currentBeat.creator_username}`}
              className="mt-1 flex items-center gap-2 text-xs text-muted-foreground hover:underline"
            >
              <Image
                src={currentBeat.creator_avatar_url || DEFAULT_AVATAR}
                alt={currentBeat.creator_username}
                width={20}
                height={20}
                className="rounded-full object-cover"
              />
              <span className="truncate">{currentBeat.creator_username}</span>
            </Link>
          </div>
        </div>

        <div className="flex min-w-0 flex-col items-center gap-2">
          <div className="flex items-center gap-4">
            <Button
              type="button"
              size="icon"
              className="h-11 w-11 rounded-full shadow-lg shadow-primary/20"
              onClick={togglePlay}
              disabled={isLoading}
            >
              {isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current" />
              )}
            </Button>
          </div>
          <div className="flex w-full items-center gap-3">
            <span className="w-10 text-right text-[10px] font-mono text-muted-foreground">
              {formatTime(progress)}
            </span>
            <Slider
              value={[Math.min(progress, duration || 0)]}
              min={0}
              max={duration || 0}
              step={1}
              onValueChange={([value]) => seek(value)}
              className="flex-1"
            />
            <span className="w-10 text-[10px] font-mono text-muted-foreground">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          <div className="hidden items-center gap-2 md:flex">
            <Volume2 className="h-4 w-4 text-muted-foreground" />
            <Slider
              value={[volume]}
              min={0}
              max={1}
              step={0.05}
              onValueChange={([value]) => setVolume(value)}
              className="w-24"
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="rounded-full"
            onClick={closePlayer}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  )
}

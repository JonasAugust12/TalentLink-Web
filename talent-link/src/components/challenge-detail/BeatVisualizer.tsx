import Image from 'next/image'
import { Pause, Play, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Beat } from '@/types/challenge'

interface BeatVisualizerProps {
  beat: Beat
  isPlaying: boolean
  onPlayToggle: () => void
}

const DEFAULT_COVER = '/web-app-manifest-192x192.png'

export default function BeatVisualizer({ beat, isPlaying, onPlayToggle }: BeatVisualizerProps) {
  return (
    <div className="group relative aspect-square overflow-hidden rounded-3xl border border-border/40 bg-card/70 shadow-lg backdrop-blur-sm md:aspect-4/3">
      <Image
        src={beat.cover_image_url || DEFAULT_COVER}
        alt={beat.title}
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 60vw"
        className="object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-linear-to-t from-background via-background/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 md:p-8">
        <Button
          size="icon"
          onClick={onPlayToggle}
          disabled={!beat.audio_url}
          className="h-20 w-20 rounded-full border border-primary/30 bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 hover:bg-primary"
        >
          {isPlaying ? (
            <Pause className="h-9 w-9 fill-current" />
          ) : (
            <Play className="h-9 w-9 fill-current" />
          )}
        </Button>
        <Button
          size="icon"
          variant="outline"
          className="h-12 w-12 rounded-full border-border/40 bg-background/40 backdrop-blur-md"
        >
          <Share2 className="h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}

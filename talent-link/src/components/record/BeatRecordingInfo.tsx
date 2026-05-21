import Image from 'next/image'
import { useTranslations } from 'next-intl'
import type { Beat } from '@/types/challenge'

type RecordingMode = 'with-beat' | 'vocal-only'

interface BeatRecordingInfoProps {
  beat: Beat
  durationSeconds: number
  recordingMode: RecordingMode
}

const DEFAULT_COVER = '/web-app-manifest-192x192.png'

function formatTime(totalSeconds: number) {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '00:00'
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = Math.floor(totalSeconds % 60)
  return [minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':')
}

export default function BeatRecordingInfo({
  beat,
  durationSeconds,
  recordingMode,
}: BeatRecordingInfoProps) {
  const t = useTranslations('Challenge.record')
  const modeLabel = recordingMode === 'with-beat' ? t('modeWithBeat') : t('modeVocalOnly')

  return (
    <aside className="space-y-6">
      <div className="rounded-3xl border border-border/40 bg-card/70 p-6 backdrop-blur-sm">
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-muted shadow-lg">
            <Image
              src={beat.cover_image_url || DEFAULT_COVER}
              alt={beat.title}
              fill
              sizes="64px"
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground">{beat.title}</h2>
            {beat.genre && <p className="text-sm font-medium text-primary">{beat.genre}</p>}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-border/40 bg-background/50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {t('bpm')}
            </p>
            <p className="mt-1 text-2xl font-black text-primary">{beat.bpm}</p>
          </div>
          {beat.key_signature && (
            <div className="rounded-xl border border-border/40 bg-background/50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                {t('key')}
              </p>
              <p className="mt-1 text-2xl font-black text-primary">{beat.key_signature}</p>
            </div>
          )}
          <div className="rounded-xl border border-border/40 bg-background/50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {t('duration')}
            </p>
            <p className="mt-1 text-2xl font-black text-primary">{formatTime(durationSeconds)}</p>
          </div>
          <div className="rounded-xl border border-border/40 bg-background/50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              {t('mode')}
            </p>
            <p className="mt-1 text-2xl font-black text-primary">{modeLabel}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

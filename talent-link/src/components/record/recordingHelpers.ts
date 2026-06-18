import type { Beat } from '@/types/challenge'

export type RecordingMode = 'with-beat' | 'vocal-only'

export function formatRecordingTime(totalSeconds: number, options?: { includeHours?: boolean }) {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return options?.includeHours ? '00:00:00' : '00:00'
  }

  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = Math.floor(totalSeconds % 60)
  const segments =
    options?.includeHours || hours > 0 ? [hours, minutes, seconds] : [minutes, seconds]

  return segments.map((value) => String(value).padStart(2, '0')).join(':')
}

export function getRecordingModeLabel({
  mode,
  withBeat,
  vocalOnly,
}: {
  mode: RecordingMode
  vocalOnly: string
  withBeat: string
}) {
  return mode === 'with-beat' ? withBeat : vocalOnly
}

export function getRecordingFileName(beatId: string) {
  return `soundspal-entry-${beatId}.webm`
}

export function getBeatDurationFallback(beat: Pick<Beat, 'duration_seconds'> | null | undefined) {
  return beat?.duration_seconds || 0
}

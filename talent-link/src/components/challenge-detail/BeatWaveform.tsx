interface BeatWaveformProps {
  duration?: number
}

const bars = [
  { height: 18, type: 'inactive' },
  { height: 36, type: 'inactive' },
  { height: 22, type: 'inactive' },
  { height: 52, type: 'active' },
  { height: 28, type: 'active' },
  { height: 44, type: 'active' },
  { height: 20, type: 'highlight' },
  { height: 58, type: 'active' },
  { height: 32, type: 'active' },
  { height: 46, type: 'future' },
  { height: 24, type: 'future' },
  { height: 40, type: 'future' },
  { height: 16, type: 'future' },
  { height: 50, type: 'future' },
  { height: 30, type: 'future' },
  { height: 56, type: 'future' },
  { height: 26, type: 'future' },
  { height: 42, type: 'future' },
  { height: 18, type: 'future' },
  { height: 48, type: 'future' },
]

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${String(secs).padStart(2, '0')}`
}

const getBarColor = (type: string) => {
  switch (type) {
    case 'inactive':
      return 'bg-primary/40'
    case 'active':
      return 'bg-primary'
    case 'highlight':
      return 'bg-accent-foreground'
    case 'future':
      return 'bg-primary/20'
    default:
      return 'bg-primary/20'
  }
}

export default function BeatWaveform({ duration = 0 }: BeatWaveformProps) {
  const currentTime = duration * 0.45
  const totalTime = duration

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/40 bg-card/70 p-6 backdrop-blur-sm">
      {/* Progress indicator */}
      <div className="absolute inset-y-0 left-0 w-[45%] border-r-2 border-primary bg-primary/10 shadow-lg shadow-primary/20" />

      {/* Waveform Bars */}
      <div className="relative flex h-24 items-center justify-center gap-1.5">
        {bars.map((bar, index) => {
          const isHighlight = bar.type === 'highlight'
          return (
            <span
              key={`${bar.height}-${index}`}
              className={`w-[3.5px] rounded-full transition-colors hover:bg-primary ${getBarColor(bar.type)} ${
                isHighlight ? 'shadow-lg shadow-accent-foreground/60' : ''
              }`}
              style={{ height: `${bar.height}px` }}
            />
          )
        })}
      </div>

      {/* Time labels */}
      <div className="relative mt-3 flex justify-between text-xs text-muted-foreground">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(totalTime)}</span>
      </div>
    </div>
  )
}

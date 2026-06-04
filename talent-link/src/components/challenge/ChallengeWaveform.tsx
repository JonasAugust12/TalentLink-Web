interface ChallengeWaveformProps {
  variant?: 'primary' | 'accent'
}

const bars = [12, 18, 10, 24, 16, 20, 8, 14]

export default function ChallengeWaveform({ variant = 'primary' }: ChallengeWaveformProps) {
  const colorClass = variant === 'accent' ? 'bg-accent-foreground' : 'bg-primary'

  return (
    <div className="flex h-8 items-end gap-1 opacity-60 transition-opacity group-hover:opacity-100">
      {bars.map((height, index) => (
        <span
          key={`${height}-${index}`}
          className={`w-1 rounded-full ${colorClass} animate-pulse`}
          style={{ height, animationDelay: `${index * 90}ms` }}
        />
      ))}
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'

interface RecordingWaveformProps {
  active?: boolean
}

const staticBars = [
  { height: 48, type: 'inactive' },
  { height: 64, type: 'inactive' },
  { height: 96, type: 'inactive' },
  { height: 128, type: 'inactive' },
  { height: 160, type: 'inactive' },
  { height: 112, type: 'inactive' },
  { height: 80, type: 'inactive' },
  { height: 192, type: 'active' },
  { height: 224, type: 'active' },
  { height: 240, type: 'highlight' },
  { height: 176, type: 'active' },
  { height: 128, type: 'active' },
  { height: 96, type: 'future' },
  { height: 64, type: 'future' },
  { height: 144, type: 'future' },
  { height: 208, type: 'future' },
  { height: 160, type: 'future' },
  { height: 80, type: 'future' },
  { height: 48, type: 'future' },
  { height: 32, type: 'future' },
  { height: 96, type: 'future' },
  { height: 144, type: 'future' },
  { height: 80, type: 'future' },
  { height: 48, type: 'future' },
  { height: 64, type: 'future' },
]

export default function RecordingWaveform({ active = false }: RecordingWaveformProps) {
  const [bars, setBars] = useState(staticBars)

  useEffect(() => {
    if (!active) return

    let frame = 0
    const interval = window.setInterval(() => {
      frame += 1
      setBars((currentBars) =>
        currentBars.map((bar, index) => {
          const wave = Math.sin(frame * 0.4 + index * 0.5) * 40
          const spike = Math.random() > 0.75 ? Math.random() * 50 : 0
          const baseHeight = staticBars[index].height
          const newHeight = Math.max(32, Math.min(240, baseHeight + wave + spike))
          return { ...bar, height: newHeight }
        }),
      )
    }, 100)

    return () => {
      window.clearInterval(interval)
      setBars(staticBars)
    }
  }, [active])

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

  return (
    <div className="relative my-6 flex h-64 min-h-62.5 items-center justify-center overflow-hidden py-6">
      {/* Center Line Guide */}
      <div className="absolute bottom-0 left-1/2 top-0 z-10 w-[1.5px] -translate-x-1/2 bg-accent-foreground/40" />

      {/* Ghost Text */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
        <p className="font-heading text-7xl font-black uppercase italic tracking-tighter text-foreground/5">
          THU ÂM
        </p>
      </div>

      {/* Waveform Bars */}
      <div className="z-10 flex h-full w-full items-center justify-center gap-1.5 px-4">
        {bars.map((bar, index) => {
          const isHighlight = bar.type === 'highlight'
          return (
            <span
              key={index}
              className={`w-[3.5px] rounded-full transition-all ${getBarColor(bar.type)} ${
                isHighlight ? 'shadow-lg shadow-accent-foreground/60' : ''
              } ${active ? 'duration-100' : 'duration-300'}`}
              style={{ height: `${bar.height}px` }}
            />
          )
        })}
      </div>
    </div>
  )
}

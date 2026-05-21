import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface MyChallengeStat {
  label: string
  value: string
  meta: string
  icon: LucideIcon
  tone: 'primary' | 'accent' | 'foreground'
}

interface MyChallengeStatsProps {
  stats: MyChallengeStat[]
}

const toneClasses: Record<MyChallengeStat['tone'], string> = {
  primary: 'text-primary',
  accent: 'text-accent-foreground dark:text-accent',
  foreground: 'text-foreground',
}

export default function MyChallengeStats({ stats }: MyChallengeStatsProps) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map((stat) => {
        const Icon = stat.icon
        return (
          <Card
            key={stat.label}
            className="group overflow-hidden border-border/40 bg-card/70 backdrop-blur-sm"
          >
            <CardContent className="relative p-6">
              <Icon className="absolute right-5 top-5 h-16 w-16 text-primary/10 transition-transform group-hover:scale-110" />
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                {stat.label}
              </p>
              <div className="flex items-baseline gap-3">
                <span
                  className={`text-4xl font-black tracking-tight md:text-5xl ${toneClasses[stat.tone]}`}
                >
                  {stat.value}
                </span>
                <span className="text-xs font-bold uppercase text-muted-foreground">
                  {stat.meta}
                </span>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

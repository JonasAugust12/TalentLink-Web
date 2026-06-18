import { BarChart3, Heart, Trophy } from 'lucide-react'

import type { BeatStatsResponse } from '@/types/challenge'

export const emptyChallengeStats: BeatStatsResponse = {
  average_score: 0,
  best_score: 0,
  total_entries: 0,
  total_votes_received: 0,
  user_id: '',
}

export function formatChallengeScore(value: number) {
  if (!Number.isFinite(value)) return '0'
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

export function getMyChallengeStatCards(
  stats: BeatStatsResponse,
  t: {
    avg: (values: { score: string }) => string
    bestScore: string
    received: string
    submitted: string
    totalEntries: string
    totalVotes: string
  },
) {
  return [
    {
      icon: Trophy,
      label: t.totalEntries,
      meta: t.submitted,
      tone: 'primary' as const,
      value: String(stats.total_entries),
    },
    {
      icon: BarChart3,
      label: t.bestScore,
      meta: t.avg({ score: formatChallengeScore(stats.average_score) }),
      tone: 'foreground' as const,
      value: formatChallengeScore(stats.best_score),
    },
    {
      icon: Heart,
      label: t.totalVotes,
      meta: t.received,
      tone: 'accent' as const,
      value: String(stats.total_votes_received),
    },
  ]
}

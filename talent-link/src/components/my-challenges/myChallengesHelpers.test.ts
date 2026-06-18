import { describe, expect, it } from 'vitest'

import {
  emptyChallengeStats,
  formatChallengeScore,
  getMyChallengeStatCards,
} from './myChallengesHelpers'

describe('my challenges helpers', () => {
  it('formats challenge scores compactly', () => {
    expect(formatChallengeScore(0)).toBe('0')
    expect(formatChallengeScore(88)).toBe('88')
    expect(formatChallengeScore(88.25)).toBe('88.3')
    expect(formatChallengeScore(Number.NaN)).toBe('0')
  })

  it('builds stat card labels and formatted score values', () => {
    const cards = getMyChallengeStatCards(
      {
        ...emptyChallengeStats,
        average_score: 81.25,
        best_score: 94.5,
        total_entries: 4,
        total_votes_received: 12,
      },
      {
        avg: ({ score }) => `Avg ${score}`,
        bestScore: 'Best score',
        received: 'received',
        submitted: 'submitted',
        totalEntries: 'Total entries',
        totalVotes: 'Total votes',
      },
    )

    expect(cards.map((card) => [card.label, card.value, card.meta])).toEqual([
      ['Total entries', '4', 'submitted'],
      ['Best score', '94.5', 'Avg 81.3'],
      ['Total votes', '12', 'received'],
    ])
  })
})

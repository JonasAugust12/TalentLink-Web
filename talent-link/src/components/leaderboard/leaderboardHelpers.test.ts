import { describe, expect, it } from 'vitest'

import type { BeatLeaderboardEntry } from '@/types/challenge'

import {
  getLeaderboardSlices,
  incrementLeaderboardEntryVote,
  leaderboardEntryToBeat,
  removeLeaderboardEntry,
} from './leaderboardHelpers'

function entry(id: string, voteCount = 0): BeatLeaderboardEntry {
  return {
    audio_url: `/entries/${id}.webm`,
    avatar_url: `/avatars/${id}.jpg`,
    beat_id: 'beat-1',
    created_at: '2026-06-01T00:00:00Z',
    display_name: `Artist ${id}`,
    explanation: 'Nice tone',
    id,
    scored_at: '2026-06-02T00:00:00Z',
    scoring_status: 'scored',
    user_id: `user-${id}`,
    username: `artist-${id}`,
    vote_count: voteCount,
  }
}

describe('leaderboard helpers', () => {
  it('converts leaderboard entries into audio-store beat tracks', () => {
    expect(leaderboardEntryToBeat(entry('one'))).toMatchObject({
      audio_url: '/entries/one.webm',
      cover_image_url: '/avatars/one.jpg',
      creator_id: 'user-one',
      creator_username: 'artist-one',
      id: 'one',
      title: 'Artist one entry',
    })
  })

  it('updates and removes entries immutably', () => {
    const entries = [entry('one', 1), entry('two', 3)]

    expect(incrementLeaderboardEntryVote(entries, 'one')).toEqual([
      expect.objectContaining({ id: 'one', vote_count: 2 }),
      expect.objectContaining({ id: 'two', vote_count: 3 }),
    ])
    expect(removeLeaderboardEntry(entries, 'two')).toEqual([entries[0]])
  })

  it('splits podium and ranking entries', () => {
    const entries = [entry('one'), entry('two'), entry('three'), entry('four')]
    expect(getLeaderboardSlices(entries)).toEqual({
      podiumEntries: entries.slice(0, 3),
      rankingEntries: entries.slice(3),
    })
  })
})

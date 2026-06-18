import type { Beat, BeatLeaderboardEntry } from '@/types/challenge'

export const LEADERBOARD_PREVIEW_LIMIT = 5
export const LEADERBOARD_PAGE_LIMIT = 20

export function leaderboardEntryToBeat(entry: BeatLeaderboardEntry): Beat {
  return {
    audio_url: entry.audio_url || '',
    bpm: 0,
    cover_image_url: entry.avatar_url || '',
    created_at: entry.created_at,
    creator_avatar_url: entry.avatar_url,
    creator_id: entry.user_id,
    creator_username: entry.username,
    description: entry.explanation || '',
    duration_seconds: 0,
    entry_count: 0,
    genre: entry.scoring_status,
    id: entry.id,
    is_active: true,
    key_signature: '',
    title: `${entry.display_name || entry.username} entry`,
    updated_at: entry.scored_at || entry.created_at,
    waveform_json: '',
  }
}

export function incrementLeaderboardEntryVote(entries: BeatLeaderboardEntry[], entryId: string) {
  return entries.map((entry) =>
    entry.id === entryId ? { ...entry, vote_count: entry.vote_count + 1 } : entry,
  )
}

export function removeLeaderboardEntry(entries: BeatLeaderboardEntry[], entryId: string) {
  return entries.filter((entry) => entry.id !== entryId)
}

export function getLeaderboardSlices(entries: BeatLeaderboardEntry[]) {
  return {
    podiumEntries: entries.slice(0, 3),
    rankingEntries: entries.slice(3),
  }
}

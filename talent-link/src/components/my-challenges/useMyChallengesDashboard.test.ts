import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { challengeService } from '@/services/challengeService'
import { useAuthStore } from '@/stores/authStore'
import type { Beat, BeatLeaderboardEntry, BeatStatsResponse } from '@/types/challenge'

import { useMyChallengesDashboard } from './useMyChallengesDashboard'

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}))

vi.mock('@/services/challengeService', () => ({
  challengeService: {
    deleteBeatEntry: vi.fn(),
    getBeatStats: vi.fn(),
    listMyBeatEntries: vi.fn(),
    listMyBeats: vi.fn(),
    voteBeatEntry: vi.fn(),
  },
}))

const translations = {
  entryDeleteError: 'Delete failed',
  entryDeleteSuccess: 'Deleted',
  loadError: 'Could not load dashboard',
  voteError: 'Vote failed',
  voteSuccess: 'Voted',
}

const stats: BeatStatsResponse = {
  average_score: 75,
  best_score: 90,
  total_entries: 2,
  total_votes_received: 3,
  user_id: 'user-1',
}

const entry: BeatLeaderboardEntry = {
  beat_id: 'beat-1',
  created_at: '2026-06-01T00:00:00Z',
  id: 'entry-1',
  scoring_status: 'completed',
  user_id: 'user-1',
  username: 'artist',
  vote_count: 2,
}

const beat: Beat = {
  audio_url: '/beat.mp3',
  bpm: 128,
  cover_image_url: '/cover.jpg',
  created_at: '2026-06-01T00:00:00Z',
  creator_id: 'user-1',
  creator_username: 'artist',
  description: 'Beat description',
  duration_seconds: 120,
  entry_count: 3,
  genre: 'Trap',
  id: 'beat-1',
  is_active: true,
  key_signature: 'C Minor',
  title: 'Beat',
  updated_at: '2026-06-02T00:00:00Z',
  waveform_json: '{}',
}

describe('useMyChallengesDashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({ user: { id: 'user-1' } as never })
    vi.mocked(challengeService.getBeatStats).mockResolvedValue(stats)
    vi.mocked(challengeService.listMyBeatEntries).mockResolvedValue({
      entries: [entry],
      pagination: {
        current_page: 1,
        page_size: 20,
        total_items: 1,
        total_pages: 1,
      },
    })
    vi.mocked(challengeService.listMyBeats).mockResolvedValue({
      beats: [beat],
      pagination: {
        current_page: 1,
        page_size: 20,
        total_items: 1,
        total_pages: 1,
      },
    })
  })

  it('loads dashboard stats, entries, and beats for the current user', async () => {
    const { result } = renderHook(() => useMyChallengesDashboard({ t: translations }))

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(challengeService.getBeatStats).toHaveBeenCalledWith('user-1')
    expect(result.current.stats).toEqual(stats)
    expect(result.current.entries).toEqual([entry])
    expect(result.current.beats).toEqual([beat])
  })

  it('increments votes in list and selected dialog state', async () => {
    vi.mocked(challengeService.voteBeatEntry).mockResolvedValue()
    const { result } = renderHook(() => useMyChallengesDashboard({ t: translations }))

    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.setSelectedEntry(entry)
    })

    await act(async () => {
      await result.current.handleVoteEntry(entry)
    })

    expect(challengeService.voteBeatEntry).toHaveBeenCalledWith('entry-1')
    expect(result.current.entries[0].vote_count).toBe(3)
    expect(result.current.selectedEntry?.vote_count).toBe(3)
  })

  it('removes deleted entries and closes their dialog', async () => {
    vi.mocked(challengeService.deleteBeatEntry).mockResolvedValue()
    const { result } = renderHook(() => useMyChallengesDashboard({ t: translations }))

    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.setSelectedEntry(entry)
    })

    await act(async () => {
      await result.current.handleDeleteEntry(entry)
    })

    expect(challengeService.deleteBeatEntry).toHaveBeenCalledWith('entry-1')
    expect(result.current.entries).toEqual([])
    expect(result.current.selectedEntry).toBeNull()
  })
})

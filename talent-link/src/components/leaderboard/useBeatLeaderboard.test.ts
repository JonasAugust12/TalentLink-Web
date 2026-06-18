import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { challengeService } from '@/services/challengeService'
import { useAudioStore } from '@/stores/audioStore'
import { useAuthStore } from '@/stores/authStore'
import type { Beat, BeatLeaderboardEntry } from '@/types/challenge'

import { useBeatLeaderboard } from './useBeatLeaderboard'

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}))

vi.mock('@/services/challengeService', () => ({
  challengeService: {
    deleteBeatEntry: vi.fn(),
    getBeat: vi.fn(),
    getBeatLeaderboard: vi.fn(),
    voteBeatEntry: vi.fn(),
  },
}))

const toastMessages = {
  entryDeleteError: 'Delete failed',
  entryDeleteSuccess: 'Deleted',
  voteError: 'Vote failed',
  voteSuccess: 'Voted',
}

function beat(): Beat {
  return {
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
}

function entry(overrides: Partial<BeatLeaderboardEntry> = {}): BeatLeaderboardEntry {
  return {
    audio_url: '/entry.webm',
    beat_id: 'beat-1',
    created_at: '2026-06-01T00:00:00Z',
    display_name: 'Singer',
    id: 'entry-1',
    scoring_status: 'scored',
    user_id: 'user-2',
    username: 'singer',
    vote_count: 2,
    ...overrides,
  }
}

function renderLeaderboard() {
  return renderHook(() =>
    useBeatLeaderboard({
      beatId: 'beat-1',
      limit: 5,
      loadError: 'Could not load leaderboard',
      toastMessages,
    }),
  )
}

describe('useBeatLeaderboard', () => {
  const playBeat = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({ user: { id: 'user-1' } as never })
    useAudioStore.setState({ playBeat: playBeat as never })
    vi.mocked(challengeService.getBeat).mockResolvedValue(beat())
    vi.mocked(challengeService.getBeatLeaderboard).mockResolvedValue({
      beat_id: 'beat-1',
      entries: [entry()],
      has_scored_entries: true,
    })
  })

  it('loads beat and leaderboard entries', async () => {
    const { result } = renderLeaderboard()

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(challengeService.getBeat).toHaveBeenCalledWith('beat-1')
    expect(challengeService.getBeatLeaderboard).toHaveBeenCalledWith('beat-1', {
      include_unscored: true,
      limit: 5,
      offset: 0,
    })
    expect(result.current.beat?.id).toBe('beat-1')
    expect(result.current.entries).toHaveLength(1)
    expect(result.current.currentUserId).toBe('user-1')
  })

  it('plays an entry as a beat track', async () => {
    const { result } = renderLeaderboard()
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.handlePlayEntry(entry())
    })

    expect(playBeat).toHaveBeenCalledWith(
      expect.objectContaining({
        audio_url: '/entry.webm',
        id: 'entry-1',
        title: 'Singer entry',
      }),
    )
  })

  it('increments votes and selected entry state', async () => {
    vi.mocked(challengeService.voteBeatEntry).mockResolvedValue()
    const { result } = renderLeaderboard()
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.setSelectedEntry(entry())
    })

    await act(async () => {
      await result.current.handleVoteEntry(entry())
    })

    expect(result.current.entries[0].vote_count).toBe(3)
    expect(result.current.selectedEntry?.vote_count).toBe(3)
  })

  it('removes deleted entries and clears selected entry', async () => {
    vi.mocked(challengeService.deleteBeatEntry).mockResolvedValue()
    const { result } = renderLeaderboard()
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.setSelectedEntry(entry())
    })

    await act(async () => {
      await result.current.handleDeleteEntry(entry())
    })

    expect(result.current.entries).toEqual([])
    expect(result.current.selectedEntry).toBeNull()
  })
})

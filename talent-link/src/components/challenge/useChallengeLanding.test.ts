import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { challengeService } from '@/services/challengeService'
import type { Beat, Genre } from '@/types/challenge'

import { CHALLENGE_LANDING_PAGE_SIZE } from './challengeLandingHelpers'
import { useChallengeLanding } from './useChallengeLanding'

vi.mock('@/services/challengeService', () => ({
  challengeService: {
    listBeats: vi.fn(),
    listGenres: vi.fn(),
  },
}))

function beat(id: string, entryCount: number): Beat {
  return {
    audio_url: '/beat.mp3',
    bpm: 128,
    cover_image_url: '/cover.jpg',
    created_at: '2026-06-01T00:00:00Z',
    creator_id: 'user-1',
    creator_username: 'artist',
    description: 'Beat description',
    duration_seconds: 120,
    entry_count: entryCount,
    genre: 'Trap',
    id,
    is_active: true,
    key_signature: 'C Minor',
    title: id,
    updated_at: '2026-06-02T00:00:00Z',
    waveform_json: '{}',
  }
}

const genres: Genre[] = [
  { id: 'genre-1', name: 'Trap', created_at: '', updated_at: '' },
  { id: 'genre-2', name: 'Lo-Fi', created_at: '', updated_at: '' },
]

describe('useChallengeLanding', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(challengeService.listGenres).mockResolvedValue({ genres, total: genres.length })
    vi.mocked(challengeService.listBeats).mockResolvedValue({
      beats: [beat('low', 1), beat('high', 10)],
      pagination: {
        current_page: 1,
        page_size: CHALLENGE_LANDING_PAGE_SIZE,
        total_items: 2,
        total_pages: 1,
      },
    })
  })

  it('loads genres, beats, and derives the hero beat', async () => {
    const { result } = renderHook(() => useChallengeLanding({ loadError: 'Could not load beats' }))

    await waitFor(() => expect(result.current.loadingBeats).toBe(false))
    await waitFor(() => expect(result.current.loadingGenres).toBe(false))

    expect(challengeService.listGenres).toHaveBeenCalled()
    expect(challengeService.listBeats).toHaveBeenCalledWith({
      genre: undefined,
      page: 1,
      page_size: CHALLENGE_LANDING_PAGE_SIZE,
    })
    expect(result.current.genres).toEqual(genres)
    expect(result.current.beats).toHaveLength(2)
    expect(result.current.heroBeat?.id).toBe('high')
  })

  it('reloads beats when the selected genre changes', async () => {
    const { result } = renderHook(() => useChallengeLanding({ loadError: 'Could not load beats' }))

    await waitFor(() => expect(result.current.loadingBeats).toBe(false))

    act(() => {
      result.current.setSelectedGenre('Lo-Fi')
    })

    await waitFor(() =>
      expect(challengeService.listBeats).toHaveBeenLastCalledWith({
        genre: 'Lo-Fi',
        page: 1,
        page_size: CHALLENGE_LANDING_PAGE_SIZE,
      }),
    )
  })

  it('surfaces beat loading errors and clears stale beats', async () => {
    vi.mocked(challengeService.listBeats).mockRejectedValue(new Error('Failed'))

    const { result } = renderHook(() => useChallengeLanding({ loadError: 'Could not load beats' }))

    await waitFor(() => expect(result.current.loadingBeats).toBe(false))

    expect(result.current.beats).toEqual([])
    expect(result.current.error).toBe('Could not load beats')
  })
})

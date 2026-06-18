import { describe, expect, it } from 'vitest'

import type { Beat } from '@/types/challenge'

import { getHeroBeat } from './challengeLandingHelpers'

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

describe('challenge landing helpers', () => {
  it('selects the beat with the highest entry count for the hero', () => {
    expect(getHeroBeat([beat('low', 2), beat('high', 9), beat('middle', 5)])?.id).toBe('high')
  })

  it('returns undefined for an empty beat list', () => {
    expect(getHeroBeat([])).toBeUndefined()
  })
})

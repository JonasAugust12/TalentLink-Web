import { describe, expect, it } from 'vitest'

import type { Beat } from '@/types/challenge'

import {
  canDeleteBeat,
  getBeatEditorFormFromBeat,
  getCreateBeatPayload,
  getUpdateBeatPayload,
  initialBeatEditorForm,
  isValidBeatBpm,
  validateBeatEditorForm,
} from './beatEditorHelpers'

function beat(overrides: Partial<Beat> = {}): Beat {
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
    title: 'Challenge Beat',
    updated_at: '2026-06-02T00:00:00Z',
    waveform_json: '{}',
    ...overrides,
  }
}

describe('beat editor helpers', () => {
  it('hydrates editor form state from a beat', () => {
    expect(getBeatEditorFormFromBeat(beat())).toEqual({
      bpm: '128',
      description: 'Beat description',
      genre: 'Trap',
      is_active: true,
      key_signature: 'C Minor',
      title: 'Challenge Beat',
    })

    expect(initialBeatEditorForm).toMatchObject({
      bpm: '',
      is_active: true,
      title: '',
    })
  })

  it('builds trimmed update payloads with optional fields omitted', () => {
    expect(
      getUpdateBeatPayload({
        bpm: '',
        description: '  ',
        genre: ' Lo-Fi ',
        is_active: false,
        key_signature: '',
        title: ' Late night beat ',
      }),
    ).toEqual({
      bpm: undefined,
      description: undefined,
      genre: 'Lo-Fi',
      is_active: false,
      key_signature: undefined,
      title: 'Late night beat',
    })
  })

  it('builds create payloads with required audio and optional cover image', () => {
    const audioFile = new File(['audio'], 'beat.mp3', { type: 'audio/mpeg' })
    const coverFile = new File(['cover'], 'cover.jpg', { type: 'image/jpeg' })

    expect(
      getCreateBeatPayload({
        audioFile,
        coverFile,
        form: {
          bpm: '140',
          description: ' New challenge ',
          genre: '',
          is_active: true,
          key_signature: ' A Minor ',
          title: ' Upload ',
        },
      }),
    ).toEqual({
      audio: audioFile,
      bpm: 140,
      cover_image: coverFile,
      description: 'New challenge',
      genre: undefined,
      key_signature: 'A Minor',
      title: 'Upload',
    })
  })

  it('allows deletion only for the creator editing an existing beat', () => {
    expect(canDeleteBeat({ beat: beat(), mode: 'edit', userId: 'user-1' })).toBe(true)
    expect(canDeleteBeat({ beat: beat(), mode: 'edit', userId: 'other-user' })).toBe(false)
    expect(canDeleteBeat({ beat: beat(), mode: 'create', userId: 'user-1' })).toBe(false)
    expect(canDeleteBeat({ beat: null, mode: 'edit', userId: 'user-1' })).toBe(false)
  })

  it('validates optional BPM only when it is present and in range', () => {
    expect(isValidBeatBpm('')).toBe(true)
    expect(isValidBeatBpm(' 128 ')).toBe(true)
    expect(isValidBeatBpm('0')).toBe(false)
    expect(isValidBeatBpm('301')).toBe(false)
    expect(isValidBeatBpm('120.5')).toBe(false)
    expect(isValidBeatBpm('fast')).toBe(false)
  })

  it('returns the first editor validation error', () => {
    const audioFile = new File(['audio'], 'beat.mp3', { type: 'audio/mpeg' })
    const validForm = { ...initialBeatEditorForm, title: 'Beat title' }

    expect(validateBeatEditorForm({ audioFile, form: initialBeatEditorForm, mode: 'create' })).toBe(
      'titleRequired',
    )
    expect(
      validateBeatEditorForm({
        audioFile,
        form: { ...validForm, bpm: '999' },
        mode: 'create',
      }),
    ).toBe('bpmInvalid')
    expect(validateBeatEditorForm({ audioFile: null, form: validForm, mode: 'create' })).toBe(
      'audioRequired',
    )
    expect(validateBeatEditorForm({ audioFile: null, form: validForm, mode: 'edit' })).toBeNull()
  })
})

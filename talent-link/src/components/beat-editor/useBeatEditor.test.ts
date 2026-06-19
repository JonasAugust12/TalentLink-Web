import { act, renderHook, waitFor } from '@testing-library/react'
import { toast } from 'sonner'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { challengeService } from '@/services/challengeService'
import { useAuthStore } from '@/stores/authStore'
import type { Beat } from '@/types/challenge'

import { useBeatEditor } from './useBeatEditor'

const push = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}))

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    loading: vi.fn(() => 'toast-1'),
    success: vi.fn(),
  },
}))

vi.mock('@/services/challengeService', () => ({
  challengeService: {
    createBeat: vi.fn(),
    deleteBeat: vi.fn(),
    getBeat: vi.fn(),
    updateBeat: vi.fn(),
  },
}))

const translations = {
  audioRequired: 'Audio required',
  beatDeleteError: 'Delete failed',
  beatDeleteSuccess: 'Deleted',
  beatSaveUpdateError: 'Update failed',
  beatSaveUploadError: 'Upload failed',
  beatUpdateSuccess: 'Updated',
  beatUploadSuccess: 'Uploaded',
  bpmInvalid: 'BPM invalid',
  deletingBeat: 'Deleting',
  loadError: 'Could not load beat',
  savingBeat: 'Saving',
  titleRequired: 'Title required',
  uploadingBeat: 'Uploading',
}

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

describe('useBeatEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({ user: { id: 'user-1' } as never })
  })

  it('loads an editable beat and derives delete permission', async () => {
    vi.mocked(challengeService.getBeat).mockResolvedValue(beat())

    const { result } = renderHook(() =>
      useBeatEditor({ beatId: 'beat-1', mode: 'edit', t: translations }),
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(challengeService.getBeat).toHaveBeenCalledWith('beat-1')
    expect(result.current.form.title).toBe('Challenge Beat')
    expect(result.current.form.bpm).toBe('128')
    expect(result.current.coverPreviewUrl).toBe('/cover.jpg')
    expect(result.current.canDelete).toBe(true)
  })

  it('creates a beat and navigates to the detail page', async () => {
    const audioFile = new File(['audio'], 'beat.mp3', { type: 'audio/mpeg' })
    vi.mocked(challengeService.createBeat).mockResolvedValue(beat({ id: 'beat-created' }))

    const { result } = renderHook(() => useBeatEditor({ mode: 'create', t: translations }))

    act(() => {
      result.current.setAudioFile(audioFile)
      result.current.setForm({
        ...result.current.form,
        bpm: '140',
        title: ' New beat ',
      })
    })

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(challengeService.createBeat).toHaveBeenCalledWith(
      expect.objectContaining({
        audio: audioFile,
        bpm: 140,
        title: 'New beat',
      }),
    )
    expect(push).toHaveBeenCalledWith('/challenge/beat-created')
  })

  it('blocks submit when BPM is outside the supported range', async () => {
    const audioFile = new File(['audio'], 'beat.mp3', { type: 'audio/mpeg' })
    const { result } = renderHook(() => useBeatEditor({ mode: 'create', t: translations }))

    act(() => {
      result.current.setAudioFile(audioFile)
      result.current.setForm({
        ...result.current.form,
        bpm: '999',
        title: 'Beat with impossible BPM',
      })
    })

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(toast.error).toHaveBeenCalledWith('BPM invalid')
    expect(challengeService.createBeat).not.toHaveBeenCalled()
  })
})

import type { ChangeEvent } from 'react'
import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { adminService } from '@/services/adminService'
import { userService } from '@/services/userService'
import { videoService } from '@/services/videoService'
import type { AdminUser } from '@/types/admin'

import { useAdminProfileEditor } from './useAdminProfileEditor'

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    message: vi.fn(),
    success: vi.fn(),
  },
}))

vi.mock('@/services/adminService', () => ({
  adminService: {
    createUserExperience: vi.fn(),
    deleteUserMedia: vi.fn(),
    getUserMediaByUsername: vi.fn(),
    updateUserGenres: vi.fn(),
    updateUserProfile: vi.fn(),
    uploadUserAvatar: vi.fn(),
    uploadUserCover: vi.fn(),
    uploadUserMedia: vi.fn(),
  },
}))

vi.mock('@/services/userService', () => ({
  userService: {
    getGenres: vi.fn(),
    listUserExperiences: vi.fn(),
  },
}))

vi.mock('@/services/videoService', () => ({
  videoService: {
    getUserVideos: vi.fn(),
  },
}))

const targetUser: AdminUser = {
  id: 'user-1',
  username: 'artist',
  display_name: 'Artist',
  email: 'artist@example.com',
  role: 'producer',
  brief_bio: 'Session producer',
  city: 'Ho Chi Minh City',
  country: 'Vietnam',
  avatar_url: '/avatar.jpg',
  cover_url: '/cover.jpg',
  genres: [{ id: 'genre-1', name: 'Pop', created_at: '', updated_at: '' }],
  is_featured: false,
  is_verified: true,
  status: 'active',
  created_at: '2026-06-01T00:00:00Z',
}

function changeEvent(name: string, value: string) {
  return {
    target: { name, value },
  } as ChangeEvent<HTMLInputElement>
}

function renderEditorHook(onUpdate = vi.fn()) {
  return renderHook(() =>
    useAdminProfileEditor({
      onUpdate,
      targetUser,
      tLoadError: 'Failed to load profile',
    }),
  )
}

describe('useAdminProfileEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(adminService.getUserMediaByUsername).mockResolvedValue({
      media: [
        {
          id: 'media-1',
          created_at: '2026-06-01T00:00:00Z',
          file_name: 'photo.jpg',
          file_size: 100,
          file_url: '/photo.jpg',
          height: 600,
          media_type: 'portfolio',
          mime_type: 'image/jpeg',
          updated_at: '2026-06-01T00:00:00Z',
          user_id: 'user-1',
          width: 800,
        },
      ],
      total: 1,
    })
    vi.mocked(userService.listUserExperiences).mockResolvedValue([])
    vi.mocked(videoService.getUserVideos).mockResolvedValue({ items: [], total: 0 })
    vi.mocked(userService.getGenres).mockResolvedValue([
      { id: 'genre-1', name: 'Pop', created_at: '', updated_at: '' },
      { id: 'genre-2', name: 'Rock', created_at: '', updated_at: '' },
    ])
  })

  it('loads target user profile data for admin editing', async () => {
    const { result } = renderEditorHook()

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(adminService.getUserMediaByUsername).toHaveBeenCalledWith('artist')
    expect(result.current.formBasic.display_name).toBe('Artist')
    expect(result.current.formBasic.genres).toEqual(['Pop'])
    expect(result.current.formContact.email).toBe('artist@example.com')
    expect(result.current.media.avatarUrl).toBe('/avatar.jpg')
    expect(result.current.galleryEditor.gallery).toHaveLength(1)
    expect(result.current.availableGenres).toEqual([
      { label: 'Pop', value: 'Pop' },
      { label: 'Rock', value: 'Rock' },
    ])
  })

  it('saves basic profile changes and updates genres', async () => {
    const onUpdate = vi.fn()
    vi.mocked(adminService.updateUserProfile).mockResolvedValue({
      ...targetUser,
      display_name: 'Updated Artist',
      brief_bio: 'Updated bio',
    })
    vi.mocked(adminService.updateUserGenres).mockResolvedValue({ message: 'ok' })

    const { result } = renderEditorHook(onUpdate)
    await waitFor(() => expect(result.current.loading).toBe(false))

    act(() => {
      result.current.onBasicChange(changeEvent('display_name', ' Updated Artist '))
      result.current.onBasicChange(changeEvent('brief_bio', ' Updated bio '))
      result.current.setGenres(['Pop', 'Rock'])
    })

    await act(async () => {
      await result.current.handleSaveBasic()
    })

    expect(adminService.updateUserProfile).toHaveBeenCalledWith('user-1', {
      brief_bio: 'Updated bio',
      city: 'Ho Chi Minh City',
      country: 'Vietnam',
      detail_bio: undefined,
      display_name: 'Updated Artist',
    })
    expect(adminService.updateUserGenres).toHaveBeenCalledWith('user-1', ['Pop', 'Rock'])
    expect(onUpdate).toHaveBeenCalled()
    expect(result.current.formBasic.display_name).toBe('Updated Artist')
    expect(result.current.formBasic.genres).toEqual(['Pop', 'Rock'])
  })
})

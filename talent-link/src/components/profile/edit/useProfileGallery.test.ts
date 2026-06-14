import type { ChangeEvent } from 'react'
import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { Media } from '@/types/media'

import { useProfileGallery } from './useProfileGallery'

function createMedia(id: string): Media {
  return {
    id,
    created_at: '2026-06-14T00:00:00.000Z',
    file_name: `${id}.png`,
    file_size: 100,
    file_url: `/uploads/${id}.png`,
    height: 600,
    media_type: 'portfolio',
    mime_type: 'image/png',
    updated_at: '2026-06-14T00:00:00.000Z',
    user_id: 'user-1',
    width: 800,
  }
}

function createFileChangeEvent(files: File[]) {
  const input = document.createElement('input')
  input.type = 'file'
  Object.defineProperty(input, 'files', {
    configurable: true,
    value: files,
  })

  return { target: input } as ChangeEvent<HTMLInputElement>
}

describe('useProfileGallery', () => {
  const deleteMedia = vi.fn()
  const uploadMedia = vi.fn()
  const onDeleteError = vi.fn()
  const onDeleteSuccess = vi.fn()
  const onUploadError = vi.fn()
  const onUploadSuccess = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  function renderGalleryHook() {
    return renderHook(() =>
      useProfileGallery({
        deleteMedia,
        onDeleteError,
        onDeleteSuccess,
        onUploadError,
        onUploadSuccess,
        uploadMedia,
      }),
    )
  }

  it('uploads multiple files and prepends the latest result', async () => {
    const firstFile = new File(['first'], 'first.png', { type: 'image/png' })
    const secondFile = new File(['second'], 'second.png', { type: 'image/png' })
    uploadMedia
      .mockResolvedValueOnce(createMedia('first'))
      .mockResolvedValueOnce(createMedia('second'))

    const { result } = renderGalleryHook()

    await act(async () => {
      await result.current.handleAddGallery(createFileChangeEvent([firstFile, secondFile]))
    })

    expect(uploadMedia).toHaveBeenNthCalledWith(1, firstFile)
    expect(uploadMedia).toHaveBeenNthCalledWith(2, secondFile)
    expect(result.current.gallery.map((media) => media.id)).toEqual(['second', 'first'])
    expect(onUploadSuccess).toHaveBeenCalledWith(2)
    expect(onUploadError).not.toHaveBeenCalled()
  })

  it('optimistically deletes media and confirms success', async () => {
    deleteMedia.mockResolvedValue(undefined)
    const { result } = renderGalleryHook()

    act(() => {
      result.current.setGallery([createMedia('first'), createMedia('second')])
      result.current.requestDeleteMedia('first')
    })

    await act(async () => {
      await result.current.confirmDeleteMedia()
    })

    expect(deleteMedia).toHaveBeenCalledWith('first')
    expect(result.current.gallery.map((media) => media.id)).toEqual(['second'])
    expect(result.current.deleteDialogOpen).toBe(false)
    expect(onDeleteSuccess).toHaveBeenCalled()
  })

  it('restores the gallery when deletion fails', async () => {
    const error = new Error('Delete failed')
    deleteMedia.mockRejectedValue(error)
    const originalGallery = [createMedia('first'), createMedia('second')]
    const { result } = renderGalleryHook()

    act(() => {
      result.current.setGallery(originalGallery)
      result.current.requestDeleteMedia('first')
    })

    await act(async () => {
      await result.current.confirmDeleteMedia()
    })

    expect(result.current.gallery).toEqual(originalGallery)
    expect(onDeleteError).toHaveBeenCalledWith(error)
    expect(onDeleteSuccess).not.toHaveBeenCalled()
  })
})

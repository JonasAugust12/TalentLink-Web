import type { ChangeEvent } from 'react'
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useProfileImageEditor } from './useProfileImageEditor'

const createObjectURL = vi.fn()
const revokeObjectURL = vi.fn()

function createFileChangeEvent(file: File) {
  const input = document.createElement('input')
  input.type = 'file'
  Object.defineProperty(input, 'files', {
    configurable: true,
    value: [file],
  })

  return { target: input } as ChangeEvent<HTMLInputElement>
}

describe('useProfileImageEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    createObjectURL
      .mockReturnValueOnce('blob:crop-source')
      .mockReturnValueOnce('blob:avatar-preview')
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectURL,
    })
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectURL,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('rejects invalid files before opening the cropper', () => {
    const onValidationError = vi.fn()
    const file = new File(['document'], 'avatar.pdf', { type: 'application/pdf' })
    const event = createFileChangeEvent(file)

    const { result } = renderHook(() => useProfileImageEditor({ onValidationError }))

    act(() => {
      result.current.handleAvatarFileChange(event)
    })

    expect(onValidationError).toHaveBeenCalledWith(
      'Avatar image must be JPEG, PNG, GIF, or WebP format',
    )
    expect(result.current.cropperOpen).toBe(false)
    expect(createObjectURL).not.toHaveBeenCalled()
  })

  it('creates a cropped avatar preview and resets pending images safely', () => {
    const onValidationError = vi.fn()
    const file = new File(['avatar'], 'avatar.png', { type: 'image/png' })
    const event = createFileChangeEvent(file)

    const { result } = renderHook(() => useProfileImageEditor({ onValidationError }))

    act(() => {
      result.current.handleAvatarFileChange(event)
    })

    expect(result.current.cropperOpen).toBe(true)
    expect(result.current.cropType).toBe('avatar')
    expect(result.current.croppingImage).toBe('blob:crop-source')

    act(() => {
      result.current.handleCropComplete(new Blob(['cropped'], { type: 'image/jpeg' }))
    })

    expect(result.current.avatarFile).toMatchObject({
      name: 'cropped-image.jpg',
      type: 'image/jpeg',
    })
    expect(result.current.avatarPreviewUrl).toBe('blob:avatar-preview')
    expect(result.current.cropperOpen).toBe(false)
    expect(result.current.croppingImage).toBeNull()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:crop-source')

    act(() => {
      result.current.resetPendingImages()
    })

    expect(result.current.avatarFile).toBeNull()
    expect(result.current.avatarPreviewUrl).toBeNull()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:avatar-preview')
  })
})

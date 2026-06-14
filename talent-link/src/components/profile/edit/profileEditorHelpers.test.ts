import { describe, expect, it } from 'vitest'

import {
  getProfileEditorErrorMessage,
  getProfileImageValidationError,
} from './profileEditorHelpers'

describe('profile editor helpers', () => {
  it('prefers API error messages over generic errors and fallbacks', () => {
    expect(
      getProfileEditorErrorMessage(
        { response: { data: { message: 'Profile update failed' } } },
        'Fallback',
      ),
    ).toBe('Profile update failed')

    expect(getProfileEditorErrorMessage(new Error('Network failed'), 'Fallback')).toBe(
      'Network failed',
    )
    expect(getProfileEditorErrorMessage(null, 'Fallback')).toBe('Fallback')
  })

  it('validates profile image type and size', () => {
    const image = new File(['image'], 'avatar.png', { type: 'image/png' })
    const pdf = new File(['pdf'], 'avatar.pdf', { type: 'application/pdf' })
    const oversized = new File([new Uint8Array(6 * 1024 * 1024)], 'cover.png', {
      type: 'image/png',
    })

    expect(getProfileImageValidationError(image, 5, 'avatar')).toBeNull()
    expect(getProfileImageValidationError(pdf, 5, 'avatar')).toBe(
      'Avatar image must be JPEG, PNG, GIF, or WebP format',
    )
    expect(getProfileImageValidationError(oversized, 5, 'cover')).toBe(
      'Cover image must be less than 5MB',
    )
  })
})

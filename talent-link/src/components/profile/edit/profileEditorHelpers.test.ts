import { describe, expect, it } from 'vitest'

import {
  formatProfileLocation,
  getProfileEditorErrorMessage,
  getProfileImageValidationError,
  getVersionedProfileMediaUrl,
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

  it('formats profile locations without empty separators', () => {
    expect(formatProfileLocation('Ho Chi Minh City', 'Vietnam')).toBe('Ho Chi Minh City, Vietnam')
    expect(formatProfileLocation('Ho Chi Minh City', '')).toBe('Ho Chi Minh City')
    expect(formatProfileLocation('', 'Vietnam')).toBe('Vietnam')
    expect(formatProfileLocation()).toBe('')
  })

  it('adds media cache versions without breaking existing query strings', () => {
    expect(getVersionedProfileMediaUrl('/avatar.jpg', 123)).toBe('/avatar.jpg?v=123')
    expect(
      getVersionedProfileMediaUrl('https://media.example.com/cover.jpg?size=large', 'updated'),
    ).toBe('https://media.example.com/cover.jpg?size=large&v=updated')
    expect(getVersionedProfileMediaUrl(null, 123)).toBe('')
  })
})

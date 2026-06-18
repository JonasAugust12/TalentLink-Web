import { describe, expect, it } from 'vitest'

import {
  addGenreFallbackToExperience,
  createEmptyExperienceForm,
  formatProfileDateForApi,
  formatProfileDateForInput,
  formatProfileLocation,
  getAdminProfileInitialForms,
  getBasicProfilePayload,
  getContactProfilePayload,
  getExperienceCreatePayload,
  getProfileEditorErrorMessage,
  getProfileImageValidationError,
  getProfileGenreNames,
  getSocialProfilePayload,
  getVersionedProfileMediaUrl,
  mapGenresToOptions,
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

  it('converts profile dates between form and API formats', () => {
    expect(formatProfileDateForApi('2026-06-14')).toMatch(/^2026-06-14T00:00:00[+-]\d{2}:\d{2}$/)
    expect(formatProfileDateForApi('')).toBeUndefined()
    expect(formatProfileDateForApi('invalid')).toBeUndefined()
    expect(formatProfileDateForApi('2026-99-99')).toBeUndefined()
    expect(formatProfileDateForInput('2026-06-14T12:30:00.000Z')).toBe('2026-06-14')
    expect(formatProfileDateForInput('invalid')).toBe('')
  })

  it('hydrates admin profile forms with stable empty values', () => {
    const forms = getAdminProfileInitialForms({
      id: 'user-1',
      username: 'artist',
      display_name: 'Artist',
      role: 'producer',
      is_verified: false,
      is_featured: false,
      status: 'active',
      created_at: '2026-06-01T00:00:00Z',
      genres: [{ id: 'genre-1', name: 'Pop', created_at: '', updated_at: '' }],
    })

    expect(forms.basic).toMatchObject({
      brief_bio: '',
      display_name: 'Artist',
      genres: ['Pop'],
    })
    expect(forms.contact).toEqual({ email: '', phone_number: '' })
    expect(forms.social).toEqual({ facebook_url: '', instagram_url: '', youtube_url: '' })
  })

  it('maps genres and payloads for profile saves', () => {
    expect(getProfileGenreNames([{ name: 'Pop' }, { name: '' }])).toEqual(['Pop'])
    expect(mapGenresToOptions([{ id: 'genre-1', name: 'Pop' }])).toEqual([
      { label: 'Pop', value: 'Pop' },
    ])

    expect(
      getBasicProfilePayload({
        brief_bio: '  Producer  ',
        city: '',
        country: ' Vietnam ',
        detail_bio: '',
        display_name: ' Artist ',
        genres: ['Pop'],
      }),
    ).toEqual({
      brief_bio: 'Producer',
      city: undefined,
      country: 'Vietnam',
      detail_bio: undefined,
      display_name: 'Artist',
    })

    expect(getContactProfilePayload({ email: ' a@example.com ', phone_number: '' })).toEqual({
      email: 'a@example.com',
      phone_number: undefined,
    })
    expect(
      getSocialProfilePayload({
        facebook_url: '',
        instagram_url: ' https://instagram.com/a ',
        youtube_url: '',
      }),
    ).toEqual({
      facebook_url: undefined,
      instagram_url: 'https://instagram.com/a',
      youtube_url: undefined,
    })
  })

  it('builds experience payloads and applies genre fallback', () => {
    const emptyForm = createEmptyExperienceForm()
    expect(emptyForm).toMatchObject({ title: '', description: '', genres: [] })

    const payload = getExperienceCreatePayload({
      ...emptyForm,
      title: ' Session work ',
      description: ' Guitar and bass ',
      genres: ['Rock'],
      start_date: '2026-06-14',
    })

    expect(payload.title).toBe('Session work')
    expect(payload.description).toBe('Guitar and bass')
    expect(payload.genre_names).toEqual(['Rock'])
    expect(payload.start_date).toMatch(/^2026-06-14T00:00:00[+-]\d{2}:\d{2}$/)

    expect(
      addGenreFallbackToExperience(
        {
          id: 'exp-1',
          user_id: 'user-1',
          title: 'Session work',
        },
        ['Rock'],
      ).genres,
    ).toEqual([{ id: 'Rock', name: 'Rock' }])
  })
})

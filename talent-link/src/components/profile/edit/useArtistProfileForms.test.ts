import type { ChangeEvent } from 'react'
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { useArtistProfileForms } from './useArtistProfileForms'

function inputEvent(name: string, value: string) {
  return { target: { name, value } } as ChangeEvent<HTMLInputElement>
}

const profileForms = {
  basic: {
    brief_bio: 'Short biography',
    city: 'Ho Chi Minh City',
    country: 'Vietnam',
    detail_bio: 'Detailed biography',
    display_name: 'BÔN',
    genres: ['Electronic', 'Pop'],
  },
  contact: {
    email: 'artist@example.com',
    phone_number: '+123456789',
  },
  social: {
    facebook_url: '',
    instagram_url: 'https://instagram.com/artist',
    youtube_url: 'https://youtube.com/@artist',
  },
}

describe('useArtistProfileForms', () => {
  it('hydrates clean forms and detects field and genre changes', () => {
    const { result } = renderHook(() => useArtistProfileForms())

    act(() => result.current.hydrateForms(profileForms))
    expect(result.current.hasBasicChanges).toBe(false)
    expect(result.current.hasContactChanges).toBe(false)
    expect(result.current.hasSocialChanges).toBe(false)

    act(() => result.current.onBasicChange(inputEvent('display_name', 'Updated Artist')))
    act(() => result.current.setGenres(['Pop', 'Electronic']))
    expect(result.current.hasBasicChanges).toBe(true)
    expect(result.current.hasGenreChanges).toBe(false)

    act(() => result.current.setGenres(['Jazz']))
    expect(result.current.hasGenreChanges).toBe(true)
  })

  it('commits saved sections as the new clean snapshots', () => {
    const { result } = renderHook(() => useArtistProfileForms())
    act(() => result.current.hydrateForms(profileForms))

    act(() => result.current.onContactChange(inputEvent('email', 'updated@example.com')))
    expect(result.current.hasContactChanges).toBe(true)

    act(() =>
      result.current.commitContact({
        ...profileForms.contact,
        email: 'updated@example.com',
      }),
    )
    expect(result.current.hasContactChanges).toBe(false)

    act(() => result.current.onSocialChange(inputEvent('facebook_url', 'https://facebook.com/a')))
    expect(result.current.hasSocialChanges).toBe(true)
    act(() =>
      result.current.commitSocial({
        ...profileForms.social,
        facebook_url: 'https://facebook.com/a',
      }),
    )
    expect(result.current.hasSocialChanges).toBe(false)
  })
})

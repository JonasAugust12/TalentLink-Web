import { describe, expect, it } from 'vitest'

import {
  extractUploadedMediaUrl,
  normalizeExperienceListResponse,
  normalizeExperienceResponse,
  normalizeGenreListResponse,
  normalizeMediaListResponse,
  normalizeMediaResponse,
  normalizeNullableMediaResponse,
} from './userAdapters'

describe('userAdapters', () => {
  it('normalizes media list responses with safe totals', () => {
    const result = normalizeMediaListResponse({
      data: {
        media: [
          {
            id: 'media-1',
            user_id: 'user-1',
            file_name: 'press.jpg',
            file_size: 1024,
            file_url: 'press.jpg',
            mime_type: 'image/jpeg',
            media_type: 'image',
            width: 1200,
            height: 800,
            created_at: '2026-06-01T00:00:00Z',
            updated_at: '2026-06-01T00:00:00Z',
          },
        ],
      },
    })

    expect(result.media).toHaveLength(1)
    expect(result.total).toBe(1)
  })

  it('normalizes nested single media responses', () => {
    const result = normalizeMediaResponse({
      data: {
        media: {
          id: 'media-1',
          file_url: 'demo.mp3',
        },
      },
    })

    expect(result.id).toBe('media-1')
    expect(result.file_url).toBe('demo.mp3')
  })

  it('extracts upload URLs from top-level and nested media payloads', () => {
    expect(extractUploadedMediaUrl({ data: { media: { file_url: 'avatar.jpg' } } })).toBe(
      'avatar.jpg',
    )
    expect(extractUploadedMediaUrl({ data: { url: 'cover.jpg' } })).toBe('cover.jpg')
    expect(extractUploadedMediaUrl({ path: 'fallback.jpg' })).toBe('fallback.jpg')
  })

  it('normalizes nullable avatar and cover responses', () => {
    expect(normalizeNullableMediaResponse({ data: { file_url: 'avatar.jpg' } })).toEqual({
      file_url: 'avatar.jpg',
    })
    expect(normalizeNullableMediaResponse(null)).toBeNull()
  })

  it('normalizes single experience wrappers', () => {
    const result = normalizeExperienceResponse({
      data: {
        experience: {
          id: 'experience-1',
          user_id: 'user-1',
          title: 'Live sound engineer',
        },
      },
    })

    expect(result.title).toBe('Live sound engineer')
  })

  it('normalizes experience list fallback shapes', () => {
    expect(
      normalizeExperienceListResponse({
        data: {
          records: [{ id: 'experience-1', user_id: 'user-1' }],
        },
      }),
    ).toHaveLength(1)

    const wrapped = normalizeExperienceListResponse({
      data: {
        experiences: [{ id: 'experience-2', user_id: 'user-1' }],
      },
    })
    expect(wrapped[0].id).toBe('experience-2')
  })

  it('normalizes genre list responses', () => {
    const result = normalizeGenreListResponse({
      data: {
        genres: [{ id: 'genre-1', name: 'Pop' }],
      },
    })

    expect(result).toEqual([{ id: 'genre-1', name: 'Pop' }])
  })
})

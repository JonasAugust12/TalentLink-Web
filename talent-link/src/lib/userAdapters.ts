import { isRecord, unwrapApiData } from '@/lib/apiResponse'
import type { Experience } from '@/types/experience'
import type { Media, MediaListResponse } from '@/types/media'
import type { AvatarResponse, CoverResponse, Genre } from '@/types/user'

function numberValue(value: unknown, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function firstArrayValue<T>(value: unknown): T[] {
  if (!isRecord(value)) return []
  const firstArray = Object.values(value).find(Array.isArray)
  return (firstArray as T[] | undefined) ?? []
}

function unwrapNested<T>(payload: unknown, key: string): T {
  const data = unwrapApiData<unknown>(payload)
  if (isRecord(data) && key in data && data[key] !== undefined) {
    return data[key] as T
  }
  return data as T
}

export function normalizeMediaResponse(payload: unknown): Media {
  return unwrapNested<Media>(payload, 'media')
}

export function normalizeNullableMediaResponse<T extends AvatarResponse | CoverResponse>(
  payload: unknown,
): T | null {
  const data = unwrapApiData<unknown>(payload)
  if (!data) return null
  if (isRecord(data) && 'media' in data && data.media !== undefined) {
    return data.media as T
  }
  return data as T
}

export function normalizeMediaListResponse(payload: unknown): MediaListResponse {
  const data = unwrapApiData<Partial<MediaListResponse>>(payload)
  const media = Array.isArray(data.media) ? data.media : []

  return {
    media,
    total: numberValue(data.total, media.length),
  }
}

export function extractUploadedMediaUrl(payload: unknown): string {
  const data = unwrapApiData<unknown>(payload)
  const media = isRecord(data) && isRecord(data.media) ? data.media : data

  if (!isRecord(media)) return typeof media === 'string' ? media : ''

  const url = media.url ?? media.file_url ?? media.path ?? media.storage_url
  return typeof url === 'string' ? url : ''
}

export function normalizeExperienceResponse(payload: unknown): Experience {
  return unwrapNested<Experience>(payload, 'experience')
}

export function normalizeExperienceListResponse(payload: unknown): Experience[] {
  const data = unwrapApiData<unknown>(payload)
  if (Array.isArray(data)) return data as Experience[]
  if (isRecord(data) && Array.isArray(data.experiences)) return data.experiences as Experience[]
  if (isRecord(data) && Array.isArray(data.items)) return data.items as Experience[]
  return firstArrayValue<Experience>(data)
}

export function normalizeGenreListResponse(payload: unknown): Genre[] {
  const data = unwrapApiData<unknown>(payload)
  if (Array.isArray(data)) return data as Genre[]
  if (isRecord(data) && Array.isArray(data.genres)) return data.genres as Genre[]
  return firstArrayValue<Genre>(data)
}

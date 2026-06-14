import { resolveMediaUrl } from '@/lib/utils'

type ProfileImageType = 'avatar' | 'cover'

const ALLOWED_PROFILE_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
]

export function getProfileEditorErrorMessage(error: unknown, fallback: string) {
  if (error && typeof error === 'object') {
    const maybe = error as { response?: { data?: { message?: string } } }
    const apiMessage = maybe.response?.data?.message
    if (typeof apiMessage === 'string' && apiMessage.trim().length > 0) {
      return apiMessage
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}

export function getVersionedProfileMediaUrl(
  url: string | null | undefined,
  version: string | number,
) {
  const resolvedUrl = resolveMediaUrl(url)
  if (!resolvedUrl) return ''

  const separator = resolvedUrl.includes('?') ? '&' : '?'
  return `${resolvedUrl}${separator}v=${encodeURIComponent(version)}`
}

export function formatProfileLocation(city?: string | null, country?: string | null) {
  return [city?.trim(), country?.trim()].filter(Boolean).join(', ')
}

export function getProfileImageValidationError(
  file: File,
  maxSizeMB: number,
  type: ProfileImageType,
) {
  const label = type === 'avatar' ? 'Avatar' : 'Cover'

  if (!ALLOWED_PROFILE_IMAGE_TYPES.includes(file.type)) {
    return `${label} image must be JPEG, PNG, GIF, or WebP format`
  }

  if (file.size > maxSizeMB * 1024 * 1024) {
    return `${label} image must be less than ${maxSizeMB}MB`
  }

  return null
}

export function validateProfileImageFile(
  file: File,
  maxSizeMB: number,
  type: ProfileImageType,
  onError: (message: string) => void,
) {
  const error = getProfileImageValidationError(file, maxSizeMB, type)

  if (error) {
    onError(error)
    return false
  }

  return true
}

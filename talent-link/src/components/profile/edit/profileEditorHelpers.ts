import { resolveMediaUrl } from '@/lib/utils'
import type { AdminUser } from '@/types/admin'
import type { Experience, ExperienceCreatePayload } from '@/types/experience'
import type {
  Genre,
  UserBasicUpdatePayload,
  UserContactUpdatePayload,
  UserSocialUpdatePayload,
} from '@/types/user'
import type { ArtistExperienceForm } from './ArtistExperienceTab'
import type { ArtistContactForm, ArtistSocialForm } from './ArtistProfileContactTab'
import type { ArtistBasicProfileForm } from './ArtistProfileOverviewTab'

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

export function formatProfileDateForApi(dateString: string) {
  if (!dateString) return undefined

  const [year, month, day] = dateString.split('-').map(Number)
  if (!year || !month || !day) return undefined

  const date = new Date(year, month - 1, day, 0, 0, 0)
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return undefined
  }

  const offsetMinutes = date.getTimezoneOffset()
  const offsetHours = Math.abs(Math.floor(offsetMinutes / 60))
  const remainingMinutes = Math.abs(offsetMinutes % 60)
  const offsetSign = offsetMinutes > 0 ? '-' : '+'
  const offset = `${offsetSign}${offsetHours.toString().padStart(2, '0')}:${remainingMinutes
    .toString()
    .padStart(2, '0')}`

  const formattedMonth = (date.getMonth() + 1).toString().padStart(2, '0')
  const formattedDay = date.getDate().toString().padStart(2, '0')
  return `${date.getFullYear()}-${formattedMonth}-${formattedDay}T00:00:00${offset}`
}

export function formatProfileDateForInput(dateString?: string | null) {
  if (!dateString) return ''

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().split('T')[0]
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

export function getProfileGenreNames(genres?: Array<Pick<Genre, 'name'>> | null) {
  return (genres ?? []).map((genre) => genre.name).filter(Boolean)
}

export function mapGenresToOptions(genres: Array<Pick<Genre, 'name'>> | unknown) {
  return (Array.isArray(genres) ? genres : []).map((genre) => ({
    label: genre.name,
    value: genre.name,
  }))
}

export function getAdminProfileInitialForms(user: AdminUser) {
  const genres = getProfileGenreNames(user.genres)

  return {
    basic: {
      brief_bio: user.brief_bio ?? '',
      city: user.city ?? '',
      country: user.country ?? '',
      detail_bio: user.detail_bio ?? '',
      display_name: user.display_name ?? '',
      genres,
    } satisfies ArtistBasicProfileForm,
    contact: {
      email: user.email ?? '',
      phone_number: user.phone_number ?? '',
    } satisfies ArtistContactForm,
    social: {
      facebook_url: user.facebook_url ?? '',
      instagram_url: user.instagram_url ?? '',
      youtube_url: user.youtube_url ?? '',
    } satisfies ArtistSocialForm,
  }
}

export function getBasicProfilePayload(form: ArtistBasicProfileForm): UserBasicUpdatePayload {
  return {
    brief_bio: form.brief_bio.trim() || undefined,
    city: form.city.trim() || undefined,
    country: form.country.trim() || undefined,
    detail_bio: form.detail_bio.trim() || undefined,
    display_name: form.display_name.trim() || undefined,
  }
}

export function getContactProfilePayload(form: ArtistContactForm): UserContactUpdatePayload {
  return {
    email: form.email?.trim() || undefined,
    phone_number: form.phone_number?.trim() || undefined,
  }
}

export function getSocialProfilePayload(form: ArtistSocialForm): UserSocialUpdatePayload {
  return {
    facebook_url: form.facebook_url?.trim() || undefined,
    instagram_url: form.instagram_url?.trim() || undefined,
    youtube_url: form.youtube_url?.trim() || undefined,
  }
}

export function createEmptyExperienceForm(): ArtistExperienceForm {
  return {
    description: '',
    end_date: '',
    genres: [],
    portfolio_url: '',
    start_date: '',
    title: '',
  }
}

export function getExperienceCreatePayload(form: ArtistExperienceForm): ExperienceCreatePayload {
  return {
    description: form.description.trim() || undefined,
    end_date: formatProfileDateForApi(form.end_date),
    genre_names: form.genres,
    portfolio_url: form.portfolio_url.trim() || undefined,
    start_date: formatProfileDateForApi(form.start_date),
    title: form.title.trim() || undefined,
  }
}

export function addGenreFallbackToExperience(
  experience: Experience,
  genreNames: string[],
): Experience {
  if (!genreNames.length || experience.genres?.length) return experience

  return {
    ...experience,
    genres: genreNames.map((genre) => ({ id: genre, name: genre })),
  }
}

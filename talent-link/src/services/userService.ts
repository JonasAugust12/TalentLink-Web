import axiosClient from '@/api/axios'
import type {
  User,
  Genre,
  UserBasicUpdatePayload,
  UserContactUpdatePayload,
  UserSocialUpdatePayload,
  UserGenresUpdatePayload,
  AvatarResponse,
  CoverResponse,
} from '@/types/user'
import type { Media, MediaListResponse } from '@/types/media'
import type { Experience, ExperienceCreatePayload } from '@/types/experience'

export const userService = {
  // USER
  getMe: async (): Promise<User> => {
    const res = await axiosClient.get('/users/me')
    return res.data?.data ?? res.data
  },

  getUser: async (id: string): Promise<User> => {
    const res = await axiosClient.get(`/users/${id}`)
    return res.data?.data ?? res.data
  },

  getUserByUsername: async (username: string): Promise<User> => {
    const res = await axiosClient.get(`/users/${username}`)
    return res.data?.data ?? res.data
  },

  // BASIC
  updateBasic: async (payload: UserBasicUpdatePayload): Promise<User> => {
    const res = await axiosClient.put('/users/me/basic', payload)
    return res.data?.data ?? res.data
  },

  // CONTACT
  updateContact: async (payload: UserContactUpdatePayload): Promise<User> => {
    const res = await axiosClient.put('/users/me/contact', payload)
    return res.data?.data ?? res.data
  },

  // AVATAR / COVER
  uploadAvatar: async (file: File): Promise<string> => {
    const tryFields = ['file', 'avatar', 'image']
    let lastErr: unknown
    for (const field of tryFields) {
      try {
        const form = new FormData()
        form.append(field, file)
        const res = await axiosClient.post('/users/me/avatar', form)
        const data = res.data?.data ?? res.data
        return data?.url ?? data?.file_url ?? data?.path ?? ''
      } catch (e) {
        lastErr = e
        continue
      }
    }
    throw lastErr
  },

  uploadCover: async (file: File): Promise<string> => {
    const tryFields = ['file', 'cover', 'image']
    let lastErr: unknown
    for (const field of tryFields) {
      try {
        const form = new FormData()
        form.append(field, file)
        const res = await axiosClient.post('/users/me/cover', form)
        const data = res.data?.data ?? res.data
        return data?.url ?? data?.file_url ?? data?.path ?? ''
      } catch (e) {
        lastErr = e
        continue
      }
    }
    throw lastErr
  },

  getMyAvatar: async (): Promise<AvatarResponse | null> => {
    const res = await axiosClient.get('/users/me/avatar')
    return res.data ?? null
  },

  getMyCover: async (): Promise<CoverResponse | null> => {
    const res = await axiosClient.get('/users/me/cover')
    return res.data ?? null
  },

  // MEDIA GALLERY
  getMyMedia: async (include_inactive?: boolean): Promise<MediaListResponse> => {
    const res = await axiosClient.get('/users/me/media', {
      params: include_inactive ? { include_inactive: true } : undefined,
    })
    const data = res.data?.data ?? res.data
    return {
      media: data?.media ?? [],
      total: data?.total ?? data?.media?.length ?? 0,
    }
  },

  getUserMediaByUsername: async (username: string): Promise<MediaListResponse> => {
    const res = await axiosClient.get(`/users/media/${username}`)
    const data = res.data?.data ?? res.data
    return {
      media: data?.media ?? [],
      total: data?.total ?? data?.media?.length ?? 0,
    }
  },

  uploadMedia: async (file: File): Promise<Media> => {
    const form = new FormData()
    form.append('file', file)
    const res = await axiosClient.post('/users/me/media', form)
    return res.data?.data ?? res.data
  },

  deleteMedia: async (id: string): Promise<void> => {
    await axiosClient.delete(`/users/me/media/${id}`)
  },

  // ===== EXPERIENCES =====
  getExperience: async (id: string): Promise<Experience> => {
    const res = await axiosClient.get(`/experiences/${id}`)
    const data = res.data?.data ?? res.data
    return data?.experience ?? data
  },

  deleteExperience: async (id: string): Promise<void> => {
    await axiosClient.delete(`/experiences/${id}`)
  },

  listUserExperiences: async (username: string): Promise<Experience[]> => {
    const res = await axiosClient.get(`/users/experiences/${username}`)
    // Backend responses have varied over time, so accept the common array wrappers.
    const data = res.data?.data ?? res.data
    if (Array.isArray(data)) return data as Experience[]
    if (Array.isArray(data?.experiences)) return data.experiences as Experience[]
    // Fallback to the first array value if the wrapper key changes.
    const firstArray = Object.values(data || {}).find(Array.isArray)
    return (firstArray as Experience[]) || []
  },

  createExperience: async (payload: ExperienceCreatePayload): Promise<Experience> => {
    const res = await axiosClient.post('/experiences', payload)
    const data = res.data?.data ?? res.data
    return data?.experience ?? data
  },

  updateExperience: async (id: string, payload: Partial<Experience>): Promise<Experience> => {
    const res = await axiosClient.put(`/experiences/${id}`, payload)
    const data = res.data?.data ?? res.data
    return data?.experience ?? data
  },

  updateExperienceGenres: async (id: string, genreNames: string[]): Promise<void> => {
    // Calling the PUT endpoint to replace all genres
    await axiosClient.put(`/experiences/genres/${id}`, {
      genre_names: genreNames,
    })
  },

  // ===== SOCIAL LINKS =====
  updateSocial: async (payload: UserSocialUpdatePayload): Promise<User> => {
    const res = await axiosClient.put('/users/me/social', payload)
    return res.data?.data ?? res.data
  },

  // ===== GENRES =====
  getGenres: async (): Promise<Genre[]> => {
    const res = await axiosClient.get('/users/genres')
    return res.data?.data?.genres ?? res.data?.genres ?? []
  },

  updateGenres: async (username: string, payload: UserGenresUpdatePayload): Promise<User> => {
    const res = await axiosClient.put(`/users/genres/${username}`, payload)
    return res.data?.data ?? res.data
  },
}

import axiosClient from '@/api/axios'
import { unwrapApiData } from '@/lib/apiResponse'
import {
  extractUploadedMediaUrl,
  normalizeExperienceListResponse,
  normalizeExperienceResponse,
  normalizeGenreListResponse,
  normalizeMediaListResponse,
  normalizeMediaResponse,
  normalizeNullableMediaResponse,
} from '@/lib/userAdapters'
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
    return unwrapApiData<User>(res.data)
  },

  getUser: async (id: string): Promise<User> => {
    const res = await axiosClient.get(`/users/${id}`)
    return unwrapApiData<User>(res.data)
  },

  getUserByUsername: async (username: string): Promise<User> => {
    const res = await axiosClient.get(`/users/${username}`)
    return unwrapApiData<User>(res.data)
  },

  // BASIC
  updateBasic: async (payload: UserBasicUpdatePayload): Promise<User> => {
    const res = await axiosClient.put('/users/me/basic', payload)
    return unwrapApiData<User>(res.data)
  },

  // CONTACT
  updateContact: async (payload: UserContactUpdatePayload): Promise<User> => {
    const res = await axiosClient.put('/users/me/contact', payload)
    return unwrapApiData<User>(res.data)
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
        return extractUploadedMediaUrl(res.data)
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
        return extractUploadedMediaUrl(res.data)
      } catch (e) {
        lastErr = e
        continue
      }
    }
    throw lastErr
  },

  getMyAvatar: async (): Promise<AvatarResponse | null> => {
    const res = await axiosClient.get('/users/me/avatar')
    return normalizeNullableMediaResponse<AvatarResponse>(res.data)
  },

  getMyCover: async (): Promise<CoverResponse | null> => {
    const res = await axiosClient.get('/users/me/cover')
    return normalizeNullableMediaResponse<CoverResponse>(res.data)
  },

  // MEDIA GALLERY
  getMyMedia: async (include_inactive?: boolean): Promise<MediaListResponse> => {
    const res = await axiosClient.get('/users/me/media', {
      params: include_inactive ? { include_inactive: true } : undefined,
    })
    return normalizeMediaListResponse(res.data)
  },

  getUserMediaByUsername: async (username: string): Promise<MediaListResponse> => {
    const res = await axiosClient.get(`/users/media/${username}`)
    return normalizeMediaListResponse(res.data)
  },

  uploadMedia: async (file: File): Promise<Media> => {
    const form = new FormData()
    form.append('file', file)
    const res = await axiosClient.post('/users/me/media', form)
    return normalizeMediaResponse(res.data)
  },

  deleteMedia: async (id: string): Promise<void> => {
    await axiosClient.delete(`/users/me/media/${id}`)
  },

  // ===== EXPERIENCES =====
  getExperience: async (id: string): Promise<Experience> => {
    const res = await axiosClient.get(`/experiences/${id}`)
    return normalizeExperienceResponse(res.data)
  },

  deleteExperience: async (id: string): Promise<void> => {
    await axiosClient.delete(`/experiences/${id}`)
  },

  listUserExperiences: async (username: string): Promise<Experience[]> => {
    const res = await axiosClient.get(`/users/experiences/${username}`)
    return normalizeExperienceListResponse(res.data)
  },

  createExperience: async (payload: ExperienceCreatePayload): Promise<Experience> => {
    const res = await axiosClient.post('/experiences', payload)
    return normalizeExperienceResponse(res.data)
  },

  updateExperience: async (id: string, payload: Partial<Experience>): Promise<Experience> => {
    const res = await axiosClient.put(`/experiences/${id}`, payload)
    return normalizeExperienceResponse(res.data)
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
    return unwrapApiData<User>(res.data)
  },

  // ===== GENRES =====
  getGenres: async (): Promise<Genre[]> => {
    const res = await axiosClient.get('/users/genres')
    return normalizeGenreListResponse(res.data)
  },

  updateGenres: async (username: string, payload: UserGenresUpdatePayload): Promise<User> => {
    const res = await axiosClient.put(`/users/genres/${username}`, payload)
    return unwrapApiData<User>(res.data)
  },
}

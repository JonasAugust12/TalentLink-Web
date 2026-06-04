import axiosClient from '@/api/axios'
import type {
  Beat,
  BeatFilters,
  BeatLeaderboardEntry,
  BeatLeaderboardFilters,
  BeatLeaderboardResponse,
  BeatListResponse,
  BeatStatsResponse,
  CreateBeatPayload,
  GenreListResponse,
  MyBeatEntriesResponse,
  MyBeatEntryFilters,
  MyBeatFilters,
  MyBeatsResponse,
  UpdateBeatPayload,
} from '@/types/challenge'

export const challengeService = {
  listBeats: async (filters?: BeatFilters): Promise<BeatListResponse> => {
    const res = await axiosClient.get('/beats', { params: filters })
    return res.data?.data ?? res.data
  },

  getBeat: async (id: string): Promise<Beat> => {
    const res = await axiosClient.get(`/beats/${id}`)
    return res.data?.data ?? res.data
  },

  createBeat: async (payload: CreateBeatPayload): Promise<Beat> => {
    const formData = new FormData()
    formData.append('audio', payload.audio)
    formData.append('title', payload.title)
    if (payload.description) formData.append('description', payload.description)
    if (payload.genre) formData.append('genre', payload.genre)
    if (payload.bpm !== undefined) formData.append('bpm', String(payload.bpm))
    if (payload.key_signature) formData.append('key_signature', payload.key_signature)
    if (payload.cover_image) formData.append('cover_image', payload.cover_image)
    const res = await axiosClient.post('/beats', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data?.data ?? res.data
  },

  updateBeat: async (id: string, payload: UpdateBeatPayload): Promise<Beat> => {
    const res = await axiosClient.put(`/beats/${id}`, payload)
    return res.data?.data ?? res.data
  },

  deleteBeat: async (id: string): Promise<void> => {
    await axiosClient.delete(`/beats/${id}`)
  },

  getBeatLeaderboard: async (
    id: string,
    filters?: BeatLeaderboardFilters,
  ): Promise<BeatLeaderboardResponse> => {
    const res = await axiosClient.get(`/beats/${id}/leaderboard`, { params: filters })
    return res.data?.data ?? res.data
  },

  submitBeatEntry: async (id: string, audio: File): Promise<BeatLeaderboardEntry> => {
    const formData = new FormData()
    formData.append('audio', audio)
    const res = await axiosClient.post(`/beats/${id}/entries`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data?.data ?? res.data
  },

  voteBeatEntry: async (entryId: string): Promise<void> => {
    await axiosClient.post(`/beats/entries/${entryId}/vote`, { vote_type: 'up' })
  },

  deleteBeatEntry: async (entryId: string): Promise<void> => {
    await axiosClient.delete(`/beats/entries/${entryId}`)
  },

  getBeatStats: async (userId: string): Promise<BeatStatsResponse> => {
    const res = await axiosClient.get(`/beats/stats/${userId}`)
    return res.data?.data ?? res.data
  },

  listMyBeatEntries: async (filters?: MyBeatEntryFilters): Promise<MyBeatEntriesResponse> => {
    const res = await axiosClient.get('/beats/entries/my', { params: filters })
    return res.data?.data ?? res.data
  },

  listMyBeats: async (filters?: MyBeatFilters): Promise<MyBeatsResponse> => {
    const res = await axiosClient.get('/beats/my', { params: filters })
    return res.data?.data ?? res.data
  },

  listGenres: async (): Promise<GenreListResponse> => {
    const res = await axiosClient.get('/users/genres')
    return res.data?.data ?? res.data
  },
}

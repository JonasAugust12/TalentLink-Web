export interface Beat {
  audio_url: string
  bpm: number
  cover_image_url: string
  created_at: string
  creator_avatar_url?: string
  creator_id: string
  creator_username: string
  description: string
  duration_seconds: number
  entry_count: number
  genre: string
  id: string
  is_active: boolean
  key_signature: string
  title: string
  updated_at: string
  waveform_json: string
}

export interface BeatPagination {
  current_page: number
  page_size: number
  total_items: number
  total_pages: number
}

export interface BeatListResponse {
  beats: Beat[]
  pagination: BeatPagination
}

export interface Genre {
  created_at: string
  id: string
  name: string
  updated_at: string
}

export interface GenreListResponse {
  genres: Genre[]
  total: number
}

export interface BeatFilters {
  genre?: string
  page?: number
  page_size?: number
}

export interface CreateBeatPayload {
  audio: File
  title: string
  description?: string
  genre?: string
  bpm?: number
  key_signature?: string
  cover_image?: File
}

export interface UpdateBeatPayload {
  title?: string
  description?: string
  genre?: string
  bpm?: number
  key_signature?: string
  is_active?: boolean
}

export interface MyBeatFilters {
  genre?: string
  page?: number
  page_size?: number
}

export interface MyBeatEntryFilters {
  beat_id?: string
  scoring_status?: string
  page?: number
  page_size?: number
}

export interface BeatStatsResponse {
  average_score: number
  best_score: number
  total_entries: number
  total_votes_received: number
  user_id: string
}

export interface BeatLeaderboardEntry {
  audio_url?: string
  avatar_url?: string
  beat_id: string
  created_at: string
  display_name?: string
  explanation?: string
  expression_score?: number
  id: string
  normalized_score?: number
  pitch_score?: number
  rhythm_score?: number
  scored_at?: string
  scoring_status: string
  stability_score?: number
  tone_score?: number
  total_score?: number
  user_id: string
  username: string
  vote_count: number
}

export interface BeatLeaderboardResponse {
  beat_id: string
  entries: BeatLeaderboardEntry[]
  has_scored_entries: boolean
}

export interface MyBeatEntriesResponse {
  entries: BeatLeaderboardEntry[]
  pagination: BeatPagination
}

export interface MyBeatsResponse {
  beats: Beat[]
  pagination: BeatPagination
}

export interface BeatLeaderboardFilters {
  limit?: number
  offset?: number
  include_unscored?: boolean
}

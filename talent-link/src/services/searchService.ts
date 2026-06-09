import axiosClient from '@/api/axios'
import { normalizeJobSearchResponse, normalizeUserSearchResponse } from '@/lib/searchAdapters'
import type {
  JobSearchRequestDto,
  JobSearchResultDto,
  UserSearchRequestDto,
  UserSearchResultDto,
  BackendJobSearchResponse,
  BackendUserSearchResponse,
} from '@/types/search'

export const searchService = {
  // ===== JOBS =====

  searchJobs: async (request: JobSearchRequestDto): Promise<JobSearchResultDto> => {
    const res = await axiosClient.post<BackendJobSearchResponse>('/search/jobs', request)
    return normalizeJobSearchResponse(res.data)
  },

  // ===== USERS =====

  searchUsers: async (request: UserSearchRequestDto): Promise<UserSearchResultDto> => {
    const res = await axiosClient.post<BackendUserSearchResponse>('/search/users', request)
    return normalizeUserSearchResponse(res.data, request)
  },

  // ===== COMBINED =====

  searchAll: async (
    query: string,
  ): Promise<{ jobs: JobSearchResultDto; users: UserSearchResultDto }> => {
    const [jobs, users] = await Promise.all([
      searchService.searchJobs({
        query,
        isActive: true,
        status: 'published',
        page: 1,
        pageSize: 10,
      }),
      searchService.searchUsers({
        query,
        page: 1,
        pageSize: 10,
      }),
    ])

    return { jobs, users }
  },
}

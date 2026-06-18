import type { AdminUsersResponse, FeaturedJobsResponse, FeaturedUsersResponse } from '@/types/admin'
import { getFeaturedJobs, getFeaturedUsers } from './adminFeatured'

export interface AdminDashboardStats {
  totalFeaturedJobs: number
  totalFeaturedUsers: number
  totalUsers: number
}

export function getAdminDashboardStats({
  allUsers,
  featuredJobs,
  featuredUsers,
}: {
  allUsers?: AdminUsersResponse
  featuredJobs?: FeaturedJobsResponse
  featuredUsers?: FeaturedUsersResponse
}): AdminDashboardStats {
  return {
    totalFeaturedJobs: featuredJobs ? getFeaturedJobs(featuredJobs).total : 0,
    totalFeaturedUsers: featuredUsers ? getFeaturedUsers(featuredUsers).total : 0,
    totalUsers: allUsers?.data?.total ?? 0,
  }
}

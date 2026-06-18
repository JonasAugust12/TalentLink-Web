import { describe, expect, it } from 'vitest'

import { getAdminDashboardStats } from './adminDashboard'

describe('admin dashboard helpers', () => {
  it('normalizes dashboard totals from admin responses', () => {
    expect(
      getAdminDashboardStats({
        allUsers: { data: { users: [], total: 11, limit: 1, offset: 0 } },
        featuredJobs: { data: { jobs: [], total: 4, limit: 1, offset: 0 } },
        featuredUsers: { data: { users: [], total: 3, limit: 1, offset: 0 } },
      }),
    ).toEqual({
      totalFeaturedJobs: 4,
      totalFeaturedUsers: 3,
      totalUsers: 11,
    })
  })

  it('falls back to zero when dashboard responses are unavailable', () => {
    expect(getAdminDashboardStats({})).toEqual({
      totalFeaturedJobs: 0,
      totalFeaturedUsers: 0,
      totalUsers: 0,
    })
  })
})

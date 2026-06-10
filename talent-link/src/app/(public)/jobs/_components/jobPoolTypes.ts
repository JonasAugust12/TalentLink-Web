import type { JobPost } from '@/types/job'

export type JobType = 'all' | 'producer' | 'singer' | 'saved'
export type LocationTypeFilter = 'all' | 'remote' | 'onsite' | 'hybrid'
export type ExperienceFilter = 'all' | 'beginner' | 'intermediate' | 'expert' | 'any'
export type RecruitmentFilter = 'all' | 'full_time' | 'part_time' | 'contract' | 'one_time'

export type JobWithCreator = JobPost

export const BUDGET_RANGE_DEFAULT: [number, number] = [0, 20000000]

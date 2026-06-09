import type {
  BackendJobSearchResponse,
  BackendPagination,
  BackendUserSearchDto,
  JobPostSearchDto,
  JobSearchResultDto,
  UserSearchDto,
  UserSearchRequestDto,
  UserSearchResultDto,
} from '@/types/search'

interface NormalizeOptions {
  searchTime?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value))
}

function unwrapData(payload: unknown) {
  if (isRecord(payload) && 'data' in payload && payload.data !== undefined) {
    return payload.data
  }
  return payload
}

function numberValue(value: unknown, fallback: number) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function stringValue(value: unknown, fallback = '') {
  return typeof value === 'string' ? value : fallback
}

function booleanValue(value: unknown, fallback = false) {
  return typeof value === 'boolean' ? value : fallback
}

function stringArray(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : undefined
}

function normalizePagination(raw: unknown): BackendPagination | undefined {
  if (!isRecord(raw)) return undefined
  return {
    current_page: numberValue(raw.current_page ?? raw.page, 1),
    page_size: numberValue(raw.page_size ?? raw.pageSize, 20),
    total_pages: numberValue(raw.total_pages ?? raw.totalPages, 0),
    total_items: numberValue(raw.total_items ?? raw.total, 0),
  }
}

export function normalizeJobSearchResponse(
  payload: unknown,
  options: NormalizeOptions = {},
): JobSearchResultDto {
  const data = unwrapData(payload)
  const response = isRecord(data) ? (data as Partial<BackendJobSearchResponse>) : {}
  const pagination = normalizePagination(response.pagination)
  const posts = Array.isArray(response.posts) ? (response.posts as JobPostSearchDto[]) : []

  return {
    jobPosts: posts,
    totalCount: pagination?.total_items ?? 0,
    page: pagination?.current_page ?? 1,
    pageSize: pagination?.page_size ?? 20,
    totalPages: pagination?.total_pages ?? 0,
    searchTime: options.searchTime ?? new Date().toISOString(),
  }
}

function normalizeUser(raw: BackendUserSearchDto): UserSearchDto {
  const user = raw as Record<string, unknown>

  return {
    id: stringValue(user.id),
    email: stringValue(user.email),
    username: stringValue(user.username),
    role: stringValue(user.role),
    avatarUrl: stringValue(user.avatar_url ?? user.avatarUrl),
    isValidated: booleanValue(user.is_verified ?? user.isValidated),
    displayName: stringValue(user.display_name ?? user.displayName ?? user.username),
    location: stringValue(user.city ?? user.location) || undefined,
    genres: Array.isArray(user.genres) ? (user.genres as UserSearchDto['genres']) : undefined,
    phoneNumber: stringValue(user.phone_number ?? user.phoneNumber) || undefined,
    briefBio: stringValue(user.brief_bio ?? user.briefBio) || undefined,
    capacity: stringValue(user.capacity) || undefined,
    openHour: stringValue(user.open_hour ?? user.openHour) || undefined,
    rentPrice: stringValue(user.rent_price ?? user.rentPrice) || undefined,
    businessTypes: stringArray(user.business_types ?? user.businessTypes),
    convenientFacilities: stringArray(user.convenient_facilities ?? user.convenientFacilities),
  }
}

export function normalizeUserSearchResponse(
  payload: unknown,
  request: Pick<UserSearchRequestDto, 'page' | 'pageSize'> = {},
  options: NormalizeOptions = {},
): UserSearchResultDto {
  const data = unwrapData(payload)
  const response = isRecord(data) ? data : {}
  const users = Array.isArray(data)
    ? (data as BackendUserSearchDto[])
    : Array.isArray(response.users)
      ? (response.users as BackendUserSearchDto[])
      : []
  const pagination = normalizePagination(response.pagination)

  const totalCount = pagination?.total_items ?? users.length
  const currentPage = pagination?.current_page ?? request.page ?? 1
  const pageSize = pagination?.page_size ?? request.pageSize ?? 20
  const totalPages = pagination?.total_pages ?? Math.ceil(totalCount / pageSize)

  const finalUsers = pagination
    ? users
    : users.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return {
    userProfiles: finalUsers.map(normalizeUser),
    totalCount,
    page: currentPage,
    pageSize,
    totalPages,
    searchTime: options.searchTime ?? new Date().toISOString(),
  }
}

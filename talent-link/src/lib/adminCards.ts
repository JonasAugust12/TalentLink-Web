import type { FeaturedJob, FeaturedUser } from '@/types/admin'

export function formatAdminCardCurrency(amount: number, currency: string) {
  if (currency === 'VND') {
    return `${(amount / 1000000).toFixed(1)}M VND`
  }

  return `${amount} ${currency}`
}

export function formatAdminCardDate(dateString?: string) {
  if (!dateString) return undefined

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return dateString

  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatAdminCardCount(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`
}

export function getFeaturedActionLabel(isFeatured: boolean, isLoading?: boolean) {
  if (isLoading) return 'Processing...'
  return isFeatured ? 'Unfeature' : 'Feature'
}

export function getFeaturedActionVariant(isFeatured: boolean) {
  return isFeatured ? 'outline' : 'default'
}

export function getAdminJobBudgetLabel(
  job: Pick<FeaturedJob, 'budget_currency' | 'budget_max' | 'budget_min'>,
) {
  if (!job.budget_currency || (!job.budget_min && !job.budget_max)) return undefined

  if (job.budget_min && job.budget_max) {
    return `${formatAdminCardCurrency(job.budget_min, job.budget_currency)} - ${formatAdminCardCurrency(
      job.budget_max,
      job.budget_currency,
    )}`
  }

  if (job.budget_min) {
    return `From ${formatAdminCardCurrency(job.budget_min, job.budget_currency)}`
  }

  return `Up to ${formatAdminCardCurrency(job.budget_max!, job.budget_currency)}`
}

export function getAdminJobCreatorName(
  job: Pick<FeaturedJob, 'creator_display_name' | 'creator_username'>,
) {
  return job.creator_display_name || job.creator_username || 'Unknown creator'
}

export function getAdminUserDisplayName(user: Pick<FeaturedUser, 'display_name' | 'username'>) {
  return user.display_name || user.username || 'Unknown user'
}

export function getAdminUserInitial(user: Pick<FeaturedUser, 'display_name' | 'username'>) {
  return getAdminUserDisplayName(user).charAt(0).toUpperCase()
}

export function getAdminUserLocation(user: Pick<FeaturedUser, 'city' | 'country'>) {
  return [user.city, user.country].filter(Boolean).join(', ')
}

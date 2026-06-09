import type { JobPost } from '@/types/job'

const CURRENCY_SYMBOLS: Record<string, string> = {
  EUR: '€',
  JPY: '¥',
  USD: '$',
  VND: '₫',
}

export function formatJobBudget(
  job: Pick<JobPost, 'budget_min' | 'budget_max' | 'budget_currency'>,
  options: { negotiableLabel: string; upToLabel: string; locale?: string } = {
    negotiableLabel: 'Negotiable',
    upToLabel: 'Up to',
  },
): string {
  const { budget_min: min, budget_max: max, budget_currency: currency = 'USD' } = job

  if (!min && !max) return options.negotiableLabel

  const symbol = CURRENCY_SYMBOLS[currency] ?? currency
  const locale = options.locale || 'en-US'
  const formatNumber = (value: number) => value.toLocaleString(locale)

  if (min && max) return `${symbol} ${formatNumber(min)} - ${formatNumber(max)}`
  if (min) return `${symbol} ${formatNumber(min)}+`
  return `${options.upToLabel} ${symbol} ${formatNumber(max ?? 0)}`
}

export function formatJobDate(date: string | undefined, locale = 'en-US'): string {
  if (!date) return ''
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return ''

  return parsed.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
  })
}

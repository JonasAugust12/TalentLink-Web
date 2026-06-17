'use client'

import { useRouter } from 'next/navigation'
import {
  Banknote,
  Bookmark,
  BookmarkCheck,
  BriefcaseBusiness,
  Calendar,
  ExternalLink,
  MapPin,
  MessageCircle,
} from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { formatJobTimeAgo } from '@/lib/jobFormatters'
import { getJobInteractionState } from '@/lib/jobInteractionHelpers'
import { resolveMediaUrl } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'
import type { JobPost } from '@/types/job'

interface JobCardProps {
  job: JobPost
  onApply?: (jobId: string) => void
  onViewDetails?: (jobId: string) => void
  onToggleSave?: (jobId: string) => void
  isSaved?: boolean
  hideFooter?: boolean
}

const JobCard = ({
  job,
  onApply,
  onViewDetails,
  onToggleSave,
  isSaved = false,
  hideFooter = false,
}: JobCardProps) => {
  const router = useRouter()
  const t = useTranslations('JobDetail')
  const tOptions = useTranslations('options')
  const tCommon = useTranslations('Common')
  const userId = useAuthStore((state) => state.user?.id)
  const interaction = getJobInteractionState(job, userId)

  const stopAndRun = (event: React.MouseEvent, action: () => void) => {
    event.preventDefault()
    event.stopPropagation()
    action()
  }

  const viewDetails = () => (onViewDetails ? onViewDetails(job.id) : router.push(`/jobs/${job.id}`))

  const handlePrimaryAction = () => {
    if (interaction.primaryAction === 'manage') {
      router.push(`/jobs/${job.id}/edit`)
      return
    }
    if (interaction.primaryAction === 'contact') {
      viewDetails()
      return
    }
    if (interaction.primaryAction === 'view_application') {
      router.push('/jobs/my-applications')
      return
    }
    if (interaction.canApply) onApply?.(job.id)
  }

  const formatSalary = () => {
    if (job.budget_min === undefined && job.budget_max === undefined) return t('negotiable')
    const currency = job.budget_currency || 'USD'
    const formatter = new Intl.NumberFormat(currency === 'VND' ? 'vi-VN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    })
    const period = job.payment_type ? ` / ${tOptions(`payment.${job.payment_type}`)}` : ''
    if (job.budget_min !== undefined && job.budget_max !== undefined) {
      return `${formatter.format(job.budget_min)} - ${formatter.format(job.budget_max)}${period}`
    }
    if (job.budget_min !== undefined) return `${formatter.format(job.budget_min)}+${period}`
    return `${tCommon('upTo')} ${formatter.format(job.budget_max ?? 0)}${period}`
  }

  const location = job.location_type ? tOptions(`locationTypes.${job.location_type}`) : null
  const locationText = job.location
    ? location
      ? `${job.location} (${location})`
      : job.location
    : location || t('remote')
  const creatorName = job.creator_display_name || tCommon('unknown')
  const primaryLabel =
    interaction.primaryAction === 'manage'
      ? t('manageJob')
      : interaction.primaryAction === 'contact'
        ? t('contactTalent')
        : interaction.primaryAction === 'view_application'
          ? t('viewApplication')
          : interaction.canApply
            ? t('applyNow')
            : t('applicationsUnavailable')

  return (
    <Card className="group flex h-full flex-col overflow-hidden border-l-4 border-l-transparent transition-all duration-300 hover:border-l-primary hover:shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-start gap-4">
          {job.creator_username ? (
            <button
              type="button"
              className="relative z-10 shrink-0"
              aria-label={t('viewCreatorProfile', { name: creatorName })}
              onClick={(event) =>
                stopAndRun(event, () => router.push(`/profile/${job.creator_username}`))
              }
            >
              <CreatorAvatar job={job} name={creatorName} />
            </button>
          ) : (
            <CreatorAvatar job={job} name={creatorName} />
          )}

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <h3 className="mb-1 line-clamp-2 text-lg font-semibold transition-colors group-hover:text-primary">
                  {job.title}
                </h3>
                {job.creator_username ? (
                  <button
                    type="button"
                    className="text-left hover:underline"
                    onClick={(event) =>
                      stopAndRun(event, () => router.push(`/profile/${job.creator_username}`))
                    }
                  >
                    <CardDescription className="text-base font-medium">
                      {creatorName}
                    </CardDescription>
                  </button>
                ) : (
                  <CardDescription className="text-base font-medium">{creatorName}</CardDescription>
                )}
              </div>

              {interaction.canSave && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative z-10 shrink-0"
                  aria-label={isSaved ? t('removeSavedJob') : t('saveJob')}
                  onClick={(event) => stopAndRun(event, () => onToggleSave?.(job.id))}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-5 w-5 fill-primary text-primary" />
                  ) : (
                    <Bookmark className="h-5 w-5" />
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-4">
        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
          <div className="flex min-w-0 items-start gap-1.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="wrap-break-word">{locationText}</span>
          </div>
          <div className="flex min-w-0 items-start gap-1.5">
            <Banknote className="mt-0.5 h-4 w-4 shrink-0" />
            <span className="wrap-break-word">{formatSalary()}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 shrink-0" />
            <span>{t('updatedOn', { timeAgo: formatJobTimeAgo(job.created_at, t) })}</span>
          </div>
        </div>

        <Separator />
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">{tOptions(`postTypes.${job.post_type}`)}</Badge>
          {job.genres?.map((genre, index) => (
            <Badge key={`${genre}-${index}`} variant="secondary" className="text-xs">
              {genre}
            </Badge>
          ))}
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-foreground/80">
          {job.brief_description || job.description}
        </p>

        {job.required_skills && job.required_skills.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
              {job.post_type === 'availability' ? t('servicesOffered') : t('requiredSkills')}
            </p>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              {job.required_skills.slice(0, 2).map((skill, index) => (
                <li key={`${skill}-${index}`} className="flex items-start gap-2">
                  <span className="shrink-0 text-primary">•</span>
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>

      {!hideFooter && (
        <CardFooter className="flex-col items-stretch gap-2 pt-4">
          <div className="flex gap-2">
            <Button
              className="flex-1"
              disabled={interaction.primaryAction === 'unavailable'}
              onClick={(event) => stopAndRun(event, handlePrimaryAction)}
            >
              {interaction.primaryAction === 'manage' ? (
                <BriefcaseBusiness className="mr-2 h-4 w-4" />
              ) : interaction.primaryAction === 'contact' ? (
                <MessageCircle className="mr-2 h-4 w-4" />
              ) : null}
              {primaryLabel}
            </Button>
            <Button variant="outline" onClick={(event) => stopAndRun(event, viewDetails)}>
              <ExternalLink className="mr-2 h-4 w-4" />
              {t('viewDetails')}
            </Button>
          </div>
          {interaction.reason && interaction.primaryAction === 'unavailable' && (
            <p className="text-xs text-muted-foreground">
              {t(`interactionReasons.${interaction.reason}`)}
            </p>
          )}
        </CardFooter>
      )}
    </Card>
  )
}

function CreatorAvatar({ job, name }: { job: JobPost; name: string }) {
  return (
    <Avatar className="h-14 w-14 rounded-md border-2 border-border transition-colors group-hover:border-primary">
      <AvatarImage src={resolveMediaUrl(job.creator_avatar_url || job.creator_avatar)} alt={name} />
      <AvatarFallback className="rounded-md bg-muted font-semibold text-muted-foreground">
        {name
          .split(' ')
          .map((word) => word[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)}
      </AvatarFallback>
    </Avatar>
  )
}

export default JobCard

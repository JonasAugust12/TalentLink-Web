import Link from 'next/link'
import { Banknote, Briefcase, Calendar, MapPin } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  formatJobDateForSchema,
  formatJobSalary,
  formatJobTimeAgo,
  type JobTranslation,
} from '@/lib/jobFormatters'
import { resolveMediaUrl } from '@/lib/utils'
import type { JobPost } from '@/types/job'

export interface JobDetailPost extends JobPost {
  creator_avatar_url?: string
  creator_username?: string
}

interface JobDetailMainCardProps {
  job: JobDetailPost
  t: JobTranslation
  tCommon: JobTranslation
  tOptions: JobTranslation
}

function creatorInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function JobDetailMainCard({ job, t, tCommon, tOptions }: JobDetailMainCardProps) {
  const creatorName = job.creator_display_name || tCommon('unknown')
  const isAvailability = job.post_type === 'availability'
  const creatorAvatar = (
    <Avatar className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg border-2 border-border hover:border-primary transition-colors">
      <AvatarImage src={resolveMediaUrl(job.creator_avatar_url)} alt={creatorName} />
      <AvatarFallback className="bg-muted text-muted-foreground font-semibold">
        {creatorInitials(creatorName)}
      </AvatarFallback>
    </Avatar>
  )

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6 items-center sm:items-start">
          {job.creator_username ? (
            <Link href={`/profile/${job.creator_username}`} className="shrink-0">
              {creatorAvatar}
            </Link>
          ) : (
            <div className="shrink-0">{creatorAvatar}</div>
          )}

          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl sm:text-3xl font-bold mb-2">{job.title}</h1>
            {job.creator_username ? (
              <Link
                href={`/profile/${job.creator_username}`}
                className="text-lg text-muted-foreground font-medium hover:underline hover:text-primary transition-colors"
              >
                {creatorName}
              </Link>
            ) : (
              <p className="text-lg font-medium text-muted-foreground">{creatorName}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mb-6 text-sm">
          {job.recruitment_type ? (
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-muted-foreground" />
              <span className="capitalize">{tOptions(`employment.${job.recruitment_type}`)}</span>
            </div>
          ) : null}

          {job.location || job.location_type ? (
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span>
                {job.location
                  ? job.location_type
                    ? `${job.location} (${job.location_type})`
                    : job.location
                  : job.location_type || t('remote')}
              </span>
            </div>
          ) : null}

          <div className="flex items-center gap-2">
            <Banknote className="w-4 h-4 text-muted-foreground" />
            <span className="font-semibold text-primary">{formatJobSalary(job, tOptions, t)}</span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span>{formatJobTimeAgo(job.created_at, t)}</span>
          </div>
        </div>

        {job.genres && job.genres.length > 0 ? (
          <div className="flex flex-wrap gap-2 mb-6">
            <Badge variant="outline">{tOptions(`postTypes.${job.post_type}`)}</Badge>
            {job.genres.map((genre, index) => (
              <Badge key={`${genre}-${index}`} variant="secondary" className="text-xs">
                {genre}
              </Badge>
            ))}
          </div>
        ) : null}

        <Separator className="my-6" />

        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-3">
            {isAvailability ? t('availabilityDescriptionTitle') : t('descriptionTitle')}
          </h2>
          <p className="text-foreground/80 leading-relaxed whitespace-pre-wrap">
            {job.description}
          </p>
        </div>

        {job.work_time ? (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-3">{t('schedule')}</h2>
            <p className="text-foreground/80">{job.work_time}</p>
          </div>
        ) : null}

        {job.required_skills && job.required_skills.length > 0 ? (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-3">
              {isAvailability ? t('servicesOffered') : t('requiredSkills')}
            </h2>
            <ul className="space-y-2">
              {job.required_skills.map((skill, index) => (
                <li key={`${skill}-${index}`} className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span className="text-foreground/80">{skill}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {job.benefits && job.benefits.length > 0 ? (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-3">
              {isAvailability ? t('preferredCollaborations') : t('benefits')}
            </h2>
            <ul className="space-y-2">
              {job.benefits.map((benefit, index) => (
                <li key={`${benefit}-${index}`} className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span className="text-foreground/80">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {job.experience_level || job.recruitment_type || job.deadline || job.submission_deadline ? (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-3">{t('additionalInfo')}</h2>
            <div className="space-y-2 text-sm">
              {job.experience_level ? (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('experienceLevel')}:</span>
                  <span className="font-medium capitalize">
                    {tOptions(`experience.${job.experience_level}`)}
                  </span>
                </div>
              ) : null}

              {job.recruitment_type ? (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('employmentType')}:</span>
                  <span className="font-medium capitalize">
                    {tOptions(`employment.${job.recruitment_type}`)}
                  </span>
                </div>
              ) : null}

              {!isAvailability && job.deadline ? (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('projectDeadline')}:</span>
                  <span className="font-medium">
                    {new Date(formatJobDateForSchema(job.deadline)!).toLocaleDateString()}
                  </span>
                </div>
              ) : null}

              {!isAvailability && job.submission_deadline ? (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('applicationDeadline')}:</span>
                  <span className="font-medium">
                    {new Date(
                      formatJobDateForSchema(job.submission_deadline)!,
                    ).toLocaleDateString()}
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}

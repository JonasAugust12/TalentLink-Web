'use client'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { MapPin, Calendar, DollarSign, Eye, FileText, CheckCircle2, Circle } from 'lucide-react'
import type { FeaturedJob } from '@/types/admin'
import { cn } from '@/lib/utils'
import {
  formatAdminCardCount,
  formatAdminCardDate,
  getAdminJobBudgetLabel,
  getAdminJobCreatorName,
  getFeaturedActionLabel,
  getFeaturedActionVariant,
} from '@/lib/adminCards'

interface AdminJobCardProps {
  job: FeaturedJob
  onFeatureToggle?: (jobId: string, isFeatured: boolean) => void
  isLoading?: boolean
  selectable?: boolean
  selected?: boolean
  onSelect?: (jobId: string) => void
}

export function AdminJobCard({
  job,
  onFeatureToggle,
  isLoading,
  selectable,
  selected,
  onSelect,
}: AdminJobCardProps) {
  const budgetLabel = getAdminJobBudgetLabel(job)
  const deadlineLabel = formatAdminCardDate(job.deadline)
  const creatorName = getAdminJobCreatorName(job)
  const featureActionLabel = getFeaturedActionLabel(job.is_featured, isLoading)

  return (
    <Card
      className={cn(
        'group relative border-border/50 bg-card/70 backdrop-blur-sm transition-all duration-300 flex flex-col hover:shadow-lg h-full',
        selectable
          ? 'cursor-pointer hover:border-primary/50'
          : 'hover:-translate-y-1 hover:border-primary/30',
        selected && 'border-primary bg-primary/5 shadow-md',
      )}
      onClick={() => selectable && onSelect && onSelect(job.id)}
    >
      <CardContent className="p-5 flex flex-col h-full gap-3">
        {selectable && (
          <div className="absolute top-4 right-4 z-10">
            {selected ? (
              <CheckCircle2 className="w-6 h-6 text-primary fill-primary/20" />
            ) : (
              <Circle className="w-6 h-6 text-muted-foreground/30" />
            )}
          </div>
        )}

        <div className="mb-3">
          <h3 className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors">
            {job.title}
          </h3>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="capitalize border-primary/30 text-primary">
              {job.post_type?.replace('_', ' ') || 'Unknown'}
            </Badge>
            {job.type && (
              <Badge variant="secondary" className="capitalize">
                {job.type}
              </Badge>
            )}
            <Badge
              variant={job.status === 'published' ? 'default' : 'secondary'}
              className="capitalize"
            >
              {job.status}
            </Badge>
          </div>
        </div>

        {job.brief_description && (
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{job.brief_description}</p>
        )}

        <div className="flex items-center gap-2 mb-3 text-sm">
          <span className="text-muted-foreground">By:</span>
          <span className="font-medium truncate">{creatorName}</span>
        </div>

        {budgetLabel && (
          <div className="flex items-center gap-2 text-sm mb-3 p-2 rounded-lg bg-primary/5 border border-primary/10">
            <DollarSign className="w-4 h-4 text-primary" />
            <span className="font-medium">{budgetLabel}</span>
          </div>
        )}

        {job.location && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <MapPin className="w-4 h-4" />
            <span className="truncate">{job.location}</span>
            {job.location_type && (
              <Badge variant="outline" className="text-xs capitalize">
                {job.location_type}
              </Badge>
            )}
          </div>
        )}

        {deadlineLabel && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <Calendar className="w-4 h-4" />
            <span>Deadline: {deadlineLabel}</span>
          </div>
        )}

        {job.genres && job.genres.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {job.genres.slice(0, 3).map((genre, idx) => (
              <Badge key={idx} variant="secondary" className="text-xs">
                {genre}
              </Badge>
            ))}
            {job.genres.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{job.genres.length - 3}
              </Badge>
            )}
          </div>
        )}

        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4 p-2 rounded-lg bg-muted/30">
          {job.total_submissions !== undefined && (
            <div className="flex items-center gap-1">
              <FileText className="w-3 h-3" />
              <span>{formatAdminCardCount(job.total_submissions, 'submission')}</span>
            </div>
          )}
          {job.views_count !== undefined && (
            <div className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              <span>{formatAdminCardCount(job.views_count, 'view')}</span>
            </div>
          )}
        </div>

        <div className="grow" />

        {!selectable && onFeatureToggle && (
          <Button
            onClick={(e) => {
              e.stopPropagation()
              onFeatureToggle(job.id, job.is_featured)
            }}
            disabled={isLoading}
            variant={getFeaturedActionVariant(job.is_featured)}
            className="w-full group-hover:shadow-md transition-all"
            size="sm"
          >
            {featureActionLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

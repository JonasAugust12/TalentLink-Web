import { useTranslations } from 'next-intl'
import { Search, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'

import {
  BUDGET_RANGE_DEFAULT,
  type ExperienceFilter,
  type LocationTypeFilter,
  type RecruitmentFilter,
} from './jobPoolTypes'

interface JobPoolFiltersProps {
  availableGenres: string[]
  budgetRange: [number, number]
  hasActiveFilters: boolean
  searchQuery: string
  selectedExperience: ExperienceFilter
  selectedGenre: string
  selectedLocationType: LocationTypeFilter
  selectedRecruitment: RecruitmentFilter
  onBudgetRangeChange: (value: [number, number]) => void
  onClearFilters: () => void
  onExperienceChange: (value: ExperienceFilter) => void
  onGenreChange: (value: string) => void
  onLocationTypeChange: (value: LocationTypeFilter) => void
  onRecruitmentChange: (value: RecruitmentFilter) => void
  onSearchQueryChange: (value: string) => void
}

export function JobPoolFilters({
  availableGenres,
  budgetRange,
  hasActiveFilters,
  searchQuery,
  selectedExperience,
  selectedGenre,
  selectedLocationType,
  selectedRecruitment,
  onBudgetRangeChange,
  onClearFilters,
  onExperienceChange,
  onGenreChange,
  onLocationTypeChange,
  onRecruitmentChange,
  onSearchQueryChange,
}: JobPoolFiltersProps) {
  const t = useTranslations('JobPool')
  const tDetail = useTranslations('JobDetail')
  const tOptions = useTranslations('options')

  return (
    <aside className="lg:w-64 lg:shrink-0">
      <Card className="p-4 lg:sticky lg:top-24 shadow-sm border-border/50 bg-card/50 backdrop-blur-sm">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm uppercase tracking-wide">{t('filters.title')}</h2>
            {hasActiveFilters ? (
              <Button variant="ghost" size="sm" onClick={onClearFilters} className="h-7 text-xs">
                <X className="w-3 h-3 mr-1" />
                {t('filters.clear')}
              </Button>
            ) : null}
          </div>

          <Separator />

          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">
                {t('searchPlaceholder')}
              </label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder={t('searchPlaceholder')}
                  value={searchQuery}
                  onChange={(event) => onSearchQueryChange(event.target.value)}
                  className="pl-8 h-9 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">
                {t('filters.genre')}
              </label>
              <Select value={selectedGenre} onValueChange={onGenreChange}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder={t('filters.genreAll')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('filters.genreAll')}</SelectItem>
                  {availableGenres.map((genre) => (
                    <SelectItem key={genre} value={genre}>
                      {genre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">
                {tDetail('locationType')}
              </label>
              <Select
                value={selectedLocationType}
                onValueChange={(value) => onLocationTypeChange(value as LocationTypeFilter)}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder={t('filters.locationAll')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('filters.locationAll')}</SelectItem>
                  <SelectItem value="remote">{t('filters.remote')}</SelectItem>
                  <SelectItem value="onsite">{t('filters.onsite')}</SelectItem>
                  <SelectItem value="hybrid">{t('filters.hybrid')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">
                {tDetail('experienceLevel')}
              </label>
              <Select
                value={selectedExperience}
                onValueChange={(value) => onExperienceChange(value as ExperienceFilter)}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder={t('filters.experienceAll')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('filters.experienceAll')}</SelectItem>
                  <SelectItem value="any">{tOptions('experience.any')}</SelectItem>
                  <SelectItem value="beginner">{tOptions('experience.beginner')}</SelectItem>
                  <SelectItem value="intermediate">
                    {tOptions('experience.intermediate')}
                  </SelectItem>
                  <SelectItem value="expert">{tOptions('experience.expert')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground mb-2 block">
                {tDetail('employmentType')}
              </label>
              <Select
                value={selectedRecruitment}
                onValueChange={(value) => onRecruitmentChange(value as RecruitmentFilter)}
              >
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder={t('filters.employmentAll')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('filters.employmentAll')}</SelectItem>
                  <SelectItem value="full_time">{tOptions('employment.full_time')}</SelectItem>
                  <SelectItem value="part_time">{tOptions('employment.part_time')}</SelectItem>
                  <SelectItem value="contract">{tOptions('employment.contract')}</SelectItem>
                  <SelectItem value="one_time">{tOptions('employment.one_time')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-muted-foreground">
                  {t('filters.budgetRange')}
                </label>
                <span className="text-xs text-muted-foreground">
                  {budgetRange[0].toLocaleString()} - {budgetRange[1].toLocaleString()}
                </span>
              </div>
              <Slider
                value={budgetRange}
                min={BUDGET_RANGE_DEFAULT[0]}
                max={BUDGET_RANGE_DEFAULT[1]}
                step={500000}
                onValueChange={(values) => onBudgetRangeChange([values[0], values[1]])}
              />
            </div>
          </div>
        </div>
      </Card>
    </aside>
  )
}

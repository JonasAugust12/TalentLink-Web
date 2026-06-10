'use client'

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

interface DiscoveryFiltersProps {
  availableGenres: string[]
  availableLocations: string[]
  hasActiveFilters: boolean
  searchQuery: string
  selectedGenre: string
  selectedLocation: string
  onClearFilters: () => void
  onGenreChange: (value: string) => void
  onLocationChange: (value: string) => void
  onSearchQueryChange: (value: string) => void
}

export function DiscoveryFilters({
  availableGenres,
  availableLocations,
  hasActiveFilters,
  searchQuery,
  selectedGenre,
  selectedLocation,
  onClearFilters,
  onGenreChange,
  onLocationChange,
  onSearchQueryChange,
}: DiscoveryFiltersProps) {
  const t = useTranslations('Discovery')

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
                {t('filters.search')}
              </label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder={t('filters.search')}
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
              <label className="text-xs font-medium text-muted-foreground mb-2 block capitalize">
                {t('filters.location')}
              </label>
              <Select value={selectedLocation} onValueChange={onLocationChange}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue placeholder={t('filters.locationAll')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t('filters.locationAll')}</SelectItem>
                  {availableLocations.map((location) => (
                    <SelectItem key={location} value={location}>
                      {location}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </Card>
    </aside>
  )
}

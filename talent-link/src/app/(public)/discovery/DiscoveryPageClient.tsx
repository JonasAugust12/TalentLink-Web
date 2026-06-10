'use client'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { userService } from '@/services/userService'
import { searchService } from '@/services/searchService'
import {
  buildDiscoverySearchRequest,
  getDiscoveryLocations,
  groupDiscoveryUsers,
  type DiscoveryItem,
} from '@/lib/discovery'
import { DiscoveryFilters } from './_components/DiscoveryFilters'
import { DiscoveryHero } from './_components/DiscoveryHero'
import { DiscoveryResults } from './_components/DiscoveryResults'
import type { DiscoveryTab } from './_components/discoveryTypes'

interface DiscoveryPageClientProps {
  initialArtists: DiscoveryItem[]
  initialVenues: DiscoveryItem[]
}

const DiscoveryPageClient = ({
  initialArtists = [],
  initialVenues = [],
}: DiscoveryPageClientProps) => {
  const tCommon = useTranslations('Common')
  const unknownLabel = tCommon('unknown')

  // State
  const [artists, setArtists] = useState<DiscoveryItem[]>(initialArtists)
  const [venues, setVenues] = useState<DiscoveryItem[]>(initialVenues)
  const [loading, setLoading] = useState(false)

  // Filters
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('all')
  const [selectedLocation, setSelectedLocation] = useState('all')
  const [activeTab, setActiveTab] = useState<DiscoveryTab>('all')

  const [availableGenres, setAvailableGenres] = useState<string[]>([])
  const [availableLocations, setAvailableLocations] = useState<string[]>([])

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
    }, 500)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Fetch genres once on mount
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const systemGenres = await userService.getGenres()
        if (systemGenres && systemGenres.length > 0) {
          setAvailableGenres(systemGenres.map((g) => g.name).sort())
        }
      } catch (error) {
        console.error('Failed to fetch genres', error)
      }
    }
    fetchGenres()
  }, [])

  // Fetch data when filters change
  useEffect(() => {
    const hasInitialData = initialArtists.length > 0 || initialVenues.length > 0
    if (
      debouncedSearch === '' &&
      selectedGenre === 'all' &&
      selectedLocation === 'all' &&
      hasInitialData
    ) {
      return
    }

    const fetchData = async () => {
      try {
        setLoading(true)
        const result = await searchService.searchUsers(
          buildDiscoverySearchRequest({
            query: debouncedSearch,
            genre: selectedGenre,
            location: selectedLocation,
          }),
        )
        const grouped = groupDiscoveryUsers(result.userProfiles, unknownLabel)

        setArtists(grouped.artists)
        setVenues(grouped.venues)
      } catch (error) {
        console.error('Failed to fetch discovery data', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [
    debouncedSearch,
    selectedGenre,
    selectedLocation,
    initialArtists.length,
    initialVenues.length,
    unknownLabel,
  ])

  // Fetch locations once on mount (fetch all users to get unique locations)
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const result = await searchService.searchUsers(
          buildDiscoverySearchRequest({ pageSize: 1000 }),
        )
        setAvailableLocations(getDiscoveryLocations(result.userProfiles, unknownLabel))
      } catch (error) {
        console.error('Failed to fetch locations', error)
      }
    }
    fetchLocations()
  }, [unknownLabel])

  // Counts for UI
  const filteredArtists = artists
  const filteredVenues = venues
  const allFilteredCount = filteredArtists.length + filteredVenues.length

  // Dynamic count based on active tab
  const displayCount =
    activeTab === 'all'
      ? allFilteredCount
      : activeTab === 'artists'
        ? filteredArtists.length
        : filteredVenues.length

  const hasActiveFilters =
    searchQuery !== '' || selectedGenre !== 'all' || selectedLocation !== 'all'

  const clearFilters = () => {
    setSearchQuery('')
    setDebouncedSearch('')
    setSelectedGenre('all')
    setSelectedLocation('all')
    setArtists(initialArtists)
    setVenues(initialVenues)
  }

  return (
    <div className="min-h-screen relative pb-20">
      <DiscoveryHero />

      <div className="w-full bg-linear-to-br from-muted/50 via-muted/30 to-muted/40 relative">
        <div className="mx-auto w-full max-w-[1320px] px-4 md:px-6 py-8 md:py-10 relative z-10">
          <div className="flex flex-col lg:flex-row gap-6 relative">
            <DiscoveryFilters
              availableGenres={availableGenres}
              availableLocations={availableLocations}
              hasActiveFilters={hasActiveFilters}
              searchQuery={searchQuery}
              selectedGenre={selectedGenre}
              selectedLocation={selectedLocation}
              onClearFilters={clearFilters}
              onGenreChange={setSelectedGenre}
              onLocationChange={setSelectedLocation}
              onSearchQueryChange={setSearchQuery}
            />

            <div className="flex-1 min-w-0">
              <DiscoveryResults
                activeTab={activeTab}
                animationKey={`${searchQuery}-${selectedGenre}-${selectedLocation}`}
                artists={filteredArtists}
                displayCount={displayCount}
                loading={loading}
                venues={filteredVenues}
                onTabChange={setActiveTab}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DiscoveryPageClient

'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { challengeService } from '@/services/challengeService'
import type { Beat, Genre } from '@/types/challenge'

import { CHALLENGE_LANDING_PAGE_SIZE, getHeroBeat } from './challengeLandingHelpers'

interface UseChallengeLandingOptions {
  loadError: string
}

export function useChallengeLanding({ loadError }: UseChallengeLandingOptions) {
  const [beats, setBeats] = useState<Beat[]>([])
  const [genres, setGenres] = useState<Genre[]>([])
  const [selectedGenre, setSelectedGenre] = useState<string | undefined>()
  const [loadingBeats, setLoadingBeats] = useState(true)
  const [loadingGenres, setLoadingGenres] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchBeats = useCallback(
    async (genre?: string) => {
      setLoadingBeats(true)
      setError(null)

      try {
        const response = await challengeService.listBeats({
          genre,
          page: 1,
          page_size: CHALLENGE_LANDING_PAGE_SIZE,
        })
        setBeats(response.beats ?? [])
      } catch (err) {
        console.error('Failed to load beats', err)
        setBeats([])
        setError(loadError)
      } finally {
        setLoadingBeats(false)
      }
    },
    [loadError],
  )

  useEffect(() => {
    const fetchGenres = async () => {
      setLoadingGenres(true)

      try {
        const response = await challengeService.listGenres()
        setGenres(response.genres ?? [])
      } catch (err) {
        console.error('Failed to load genres', err)
        setGenres([])
      } finally {
        setLoadingGenres(false)
      }
    }

    void fetchGenres()
  }, [])

  useEffect(() => {
    void fetchBeats(selectedGenre)
  }, [fetchBeats, selectedGenre])

  return {
    beats,
    error,
    fetchBeats,
    genres,
    heroBeat: useMemo(() => getHeroBeat(beats), [beats]),
    loadingBeats,
    loadingGenres,
    selectedGenre,
    setSelectedGenre,
  }
}

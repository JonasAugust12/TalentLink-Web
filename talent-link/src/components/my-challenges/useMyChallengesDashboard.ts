'use client'

import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'

import { challengeService } from '@/services/challengeService'
import { useAuthStore } from '@/stores/authStore'
import type { Beat, BeatLeaderboardEntry, BeatStatsResponse } from '@/types/challenge'

import { emptyChallengeStats } from './myChallengesHelpers'

interface UseMyChallengesDashboardOptions {
  t: {
    entryDeleteError: string
    entryDeleteSuccess: string
    loadError: string
    voteError: string
    voteSuccess: string
  }
}

export function useMyChallengesDashboard({ t }: UseMyChallengesDashboardOptions) {
  const user = useAuthStore((state) => state.user)
  const [stats, setStats] = useState<BeatStatsResponse>(emptyChallengeStats)
  const [entries, setEntries] = useState<BeatLeaderboardEntry[]>([])
  const [beats, setBeats] = useState<Beat[]>([])
  const [selectedEntry, setSelectedEntry] = useState<BeatLeaderboardEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadDashboard = useCallback(async () => {
    if (!user?.id) return

    setLoading(true)
    setError(null)

    try {
      const [statsResponse, entriesResponse, beatsResponse] = await Promise.all([
        challengeService.getBeatStats(user.id),
        challengeService.listMyBeatEntries({ page: 1, page_size: 20 }),
        challengeService.listMyBeats({ page: 1, page_size: 20 }),
      ])
      setStats(statsResponse)
      setEntries(entriesResponse.entries ?? [])
      setBeats(beatsResponse.beats ?? [])
    } catch (err) {
      console.error('Failed to load challenge dashboard', err)
      setError(t.loadError)
      setStats({ ...emptyChallengeStats, user_id: user.id })
      setEntries([])
      setBeats([])
    } finally {
      setLoading(false)
    }
  }, [t.loadError, user?.id])

  useEffect(() => {
    void loadDashboard()
  }, [loadDashboard])

  const handleVoteEntry = async (entry: BeatLeaderboardEntry) => {
    try {
      await challengeService.voteBeatEntry(entry.id)
      setEntries((currentEntries) =>
        currentEntries.map((item) =>
          item.id === entry.id ? { ...item, vote_count: item.vote_count + 1 } : item,
        ),
      )
      setSelectedEntry((currentEntry) =>
        currentEntry?.id === entry.id
          ? { ...currentEntry, vote_count: currentEntry.vote_count + 1 }
          : currentEntry,
      )
      toast.success(t.voteSuccess)
    } catch (err) {
      console.error('Failed to vote entry', err)
      toast.error(t.voteError)
    }
  }

  const handleDeleteEntry = async (entry: BeatLeaderboardEntry) => {
    try {
      await challengeService.deleteBeatEntry(entry.id)
      setEntries((currentEntries) => currentEntries.filter((item) => item.id !== entry.id))
      setSelectedEntry((currentEntry) => (currentEntry?.id === entry.id ? null : currentEntry))
      toast.success(t.entryDeleteSuccess)
    } catch (err) {
      console.error('Failed to delete entry', err)
      toast.error(t.entryDeleteError)
    }
  }

  return {
    beats,
    currentUserId: user?.id,
    entries,
    error,
    handleDeleteEntry,
    handleVoteEntry,
    loadDashboard,
    loading,
    selectedEntry,
    setSelectedEntry,
    stats,
  }
}

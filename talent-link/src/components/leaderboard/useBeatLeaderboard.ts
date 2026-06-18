'use client'

import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'

import { challengeService } from '@/services/challengeService'
import { useAudioStore } from '@/stores/audioStore'
import { useAuthStore } from '@/stores/authStore'
import type { Beat, BeatLeaderboardEntry } from '@/types/challenge'

import {
  incrementLeaderboardEntryVote,
  leaderboardEntryToBeat,
  removeLeaderboardEntry,
} from './leaderboardHelpers'

interface UseBeatLeaderboardOptions {
  beatId: string
  includeUnscored?: boolean
  limit: number
  loadError: string
  toastMessages: {
    entryDeleteError: string
    entryDeleteSuccess: string
    voteError: string
    voteSuccess: string
  }
}

export function useBeatLeaderboard({
  beatId,
  includeUnscored = true,
  limit,
  loadError,
  toastMessages,
}: UseBeatLeaderboardOptions) {
  const user = useAuthStore((state) => state.user)
  const playBeat = useAudioStore((state) => state.playBeat)
  const [beat, setBeat] = useState<Beat | null>(null)
  const [entries, setEntries] = useState<BeatLeaderboardEntry[]>([])
  const [selectedEntry, setSelectedEntry] = useState<BeatLeaderboardEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadLeaderboard = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const [beatResponse, leaderboardResponse] = await Promise.all([
        challengeService.getBeat(beatId),
        challengeService.getBeatLeaderboard(beatId, {
          include_unscored: includeUnscored,
          limit,
          offset: 0,
        }),
      ])
      setBeat(beatResponse)
      setEntries(leaderboardResponse.entries ?? [])
    } catch (err) {
      console.error('Failed to load beat leaderboard', err)
      setBeat(null)
      setEntries([])
      setError(loadError)
    } finally {
      setLoading(false)
    }
  }, [beatId, includeUnscored, limit, loadError])

  useEffect(() => {
    void loadLeaderboard()
  }, [loadLeaderboard])

  const handlePlayEntry = (entry: BeatLeaderboardEntry) => {
    if (!entry.audio_url) return
    playBeat(leaderboardEntryToBeat(entry))
  }

  const handleVoteEntry = async (entry: BeatLeaderboardEntry) => {
    try {
      await challengeService.voteBeatEntry(entry.id)
      setEntries((currentEntries) => incrementLeaderboardEntryVote(currentEntries, entry.id))
      setSelectedEntry((currentEntry) =>
        currentEntry?.id === entry.id
          ? { ...currentEntry, vote_count: currentEntry.vote_count + 1 }
          : currentEntry,
      )
      toast.success(toastMessages.voteSuccess)
    } catch (err) {
      console.error('Failed to vote entry', err)
      toast.error(toastMessages.voteError)
    }
  }

  const handleDeleteEntry = async (entry: BeatLeaderboardEntry) => {
    try {
      await challengeService.deleteBeatEntry(entry.id)
      setEntries((currentEntries) => removeLeaderboardEntry(currentEntries, entry.id))
      setSelectedEntry((currentEntry) => (currentEntry?.id === entry.id ? null : currentEntry))
      toast.success(toastMessages.entryDeleteSuccess)
    } catch (err) {
      console.error('Failed to delete entry', err)
      toast.error(toastMessages.entryDeleteError)
    }
  }

  return {
    beat,
    currentUserId: user?.id,
    entries,
    error,
    handleDeleteEntry,
    handlePlayEntry,
    handleVoteEntry,
    loadLeaderboard,
    loading,
    selectedEntry,
    setBeat,
    setSelectedEntry,
  }
}

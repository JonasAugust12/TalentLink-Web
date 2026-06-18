import type { Beat } from '@/types/challenge'

export const CHALLENGE_LANDING_PAGE_SIZE = 20

export function getHeroBeat(beats: Beat[]) {
  return beats.reduce<Beat | undefined>((topBeat, beat) => {
    if (!topBeat) return beat
    return beat.entry_count > topBeat.entry_count ? beat : topBeat
  }, undefined)
}

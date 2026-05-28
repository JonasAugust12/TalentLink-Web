import { create } from 'zustand'
import type { Beat } from '@/types/challenge'

interface AudioState {
  currentBeat: Beat | null
  audioElement: HTMLAudioElement | null
  isPlaying: boolean
  isLoading: boolean
  progress: number
  duration: number
  volume: number
  playBeat: (beat: Beat) => Promise<void>
  togglePlay: () => Promise<void>
  seek: (value: number) => void
  setVolume: (value: number) => void
  stop: () => void
  closePlayer: () => void
}

const cleanupAudio = (audioElement: HTMLAudioElement | null) => {
  if (!audioElement) return
  audioElement.pause()
  audioElement.src = ''
  audioElement.load()
}

export const useAudioStore = create<AudioState>((set, get) => ({
  currentBeat: null,
  audioElement: null,
  isPlaying: false,
  isLoading: false,
  progress: 0,
  duration: 0,
  volume: 0.75,

  playBeat: async (beat) => {
    if (typeof window === 'undefined' || !beat.audio_url) return

    const { currentBeat, audioElement, volume } = get()

    if (currentBeat?.id === beat.id && audioElement) {
      await get().togglePlay()
      return
    }

    cleanupAudio(audioElement)

    const nextAudio = new Audio(beat.audio_url)
    nextAudio.volume = volume
    nextAudio.preload = 'metadata'

    nextAudio.addEventListener('loadedmetadata', () => {
      set({ duration: Number.isFinite(nextAudio.duration) ? nextAudio.duration : 0 })
    })

    nextAudio.addEventListener('timeupdate', () => {
      set({ progress: nextAudio.currentTime })
    })

    nextAudio.addEventListener('ended', () => {
      set({ isPlaying: false, progress: 0 })
      nextAudio.currentTime = 0
    })

    nextAudio.addEventListener('error', () => {
      set({ isLoading: false, isPlaying: false })
    })

    set({
      currentBeat: beat,
      audioElement: nextAudio,
      isLoading: true,
      isPlaying: false,
      progress: 0,
      duration: 0,
    })

    try {
      await nextAudio.play()
      set({ isPlaying: true, isLoading: false })
    } catch (error) {
      console.error('Failed to play beat audio', error)
      cleanupAudio(nextAudio)
      set({
        currentBeat: null,
        audioElement: null,
        isPlaying: false,
        isLoading: false,
        progress: 0,
        duration: 0,
      })
    }
  },

  togglePlay: async () => {
    const { audioElement, isPlaying } = get()
    if (!audioElement) return

    try {
      if (isPlaying) {
        audioElement.pause()
        set({ isPlaying: false })
      } else {
        await audioElement.play()
        set({ isPlaying: true })
      }
    } catch (error) {
      console.error('Failed to toggle beat audio', error)
    }
  },

  seek: (value) => {
    const { audioElement } = get()
    if (!audioElement) return

    audioElement.currentTime = value
    set({ progress: value })
  },

  setVolume: (value) => {
    const { audioElement } = get()
    if (audioElement) audioElement.volume = value
    set({ volume: value })
  },

  stop: () => {
    const { audioElement } = get()
    cleanupAudio(audioElement)
    set({
      currentBeat: null,
      audioElement: null,
      isPlaying: false,
      isLoading: false,
      progress: 0,
      duration: 0,
    })
  },

  closePlayer: () => {
    get().stop()
  },
}))

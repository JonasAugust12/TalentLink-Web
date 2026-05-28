'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  CircleStop,
  Mic,
  Music2,
  Play,
  RefreshCcw,
  RotateCcw,
  Send,
  Upload,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { challengeService } from '@/services/challengeService'
import type { Beat } from '@/types/challenge'
import RecordingWaveform from './RecordingWaveform'
import BeatRecordingInfo from './BeatRecordingInfo'

interface RecordingStudioClientProps {
  beatId: string
}

type RecordingMode = 'with-beat' | 'vocal-only'

function formatTime(totalSeconds: number) {
  if (!Number.isFinite(totalSeconds)) return '00:00'
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = Math.floor(totalSeconds % 60)
  return hours > 0
    ? [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':')
    : [minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':')
}

export default function RecordingStudioClient({ beatId }: RecordingStudioClientProps) {
  const t = useTranslations('Challenge.record')
  const tc = useTranslations('Challenge.common')
  const tt = useTranslations('Challenge.toast')
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const backingAudioRef = useRef<HTMLAudioElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [beat, setBeat] = useState<Beat | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [recordingSeconds, setRecordingSeconds] = useState(0)
  const [beatDuration, setBeatDuration] = useState(0)
  const [mode, setMode] = useState<RecordingMode>('with-beat')
  const [isRecording, setIsRecording] = useState(false)
  const [takeFile, setTakeFile] = useState<File | null>(null)
  const [takeUrl, setTakeUrl] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const loadBeat = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await challengeService.getBeat(beatId)
      setBeat(response)
    } catch (err) {
      console.error('Failed to load recording beat', err)
      setBeat(null)
      setError(t('loadError'))
    } finally {
      setLoading(false)
    }
  }, [beatId])

  useEffect(() => {
    loadBeat()
  }, [loadBeat])

  useEffect(() => {
    if (!beat?.audio_url) {
      setBeatDuration(beat?.duration_seconds || 0)
      return
    }

    const audio = new Audio(beat.audio_url)
    audio.preload = 'metadata'
    const handleLoadedMetadata = () => {
      setBeatDuration(
        Number.isFinite(audio.duration) ? Math.round(audio.duration) : beat.duration_seconds || 0,
      )
    }
    audio.addEventListener('loadedmetadata', handleLoadedMetadata)
    audio.load()

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
      audio.src = ''
    }
  }, [beat])

  useEffect(() => {
    if (!isRecording) return
    const interval = window.setInterval(() => setRecordingSeconds((value) => value + 1), 1000)
    return () => window.clearInterval(interval)
  }, [isRecording])

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop())
      backingAudioRef.current?.pause()
      if (takeUrl) URL.revokeObjectURL(takeUrl)
    }
  }, [takeUrl])

  const clearTake = () => {
    if (takeUrl) URL.revokeObjectURL(takeUrl)
    setTakeFile(null)
    setTakeUrl(null)
    setRecordingSeconds(0)
  }

  const startRecording = async (nextMode: RecordingMode) => {
    if (!beat) return
    clearTake()
    setMode(nextMode)
    chunksRef.current = []

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data)
      }

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' })
        const file = new File([blob], `soundspal-entry-${beat.id}.webm`, { type: blob.type })
        const url = URL.createObjectURL(blob)
        setTakeFile(file)
        setTakeUrl(url)
        stream.getTracks().forEach((track) => track.stop())
        streamRef.current = null
      }

      if (nextMode === 'with-beat' && beat.audio_url) {
        const backingAudio = new Audio(beat.audio_url)
        backingAudio.volume = 0.7
        backingAudioRef.current = backingAudio
        await backingAudio.play()
      }

      recorder.start()
      setRecordingSeconds(0)
      setIsRecording(true)
    } catch (err) {
      console.error('Failed to start recording', err)
      toast.error(tt('micRequired'))
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
    backingAudioRef.current?.pause()
    backingAudioRef.current = null
    setIsRecording(false)
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    clearTake()
    setTakeFile(file)
    setTakeUrl(URL.createObjectURL(file))
  }

  const submitTake = async () => {
    if (!beat || !takeFile) return
    setSubmitting(true)
    const toastId = toast.loading(tt('submitLoading'))
    try {
      await challengeService.submitBeatEntry(beat.id, takeFile)
      toast.success(tt('submitSuccess'), { id: toastId })
      setSubmitted(true)
    } catch (err) {
      console.error('Failed to submit entry', err)
      toast.error(tt('submitError'), { id: toastId })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative overflow-hidden bg-background">
      <div className="pointer-events-none absolute -left-24 top-0 h-130 w-130 rounded-full bg-primary/15 blur-[140px]" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-130 w-130 rounded-full bg-accent/40 blur-[140px]" />

      <div className="relative z-10 mx-auto w-full max-w-360 px-4 pb-24 pt-28 md:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Button variant="ghost" asChild className="w-fit gap-2">
            <Link href={beat ? `/challenge/${beat.id}` : '/challenge'}>
              <ArrowLeft className="h-4 w-4" />
              {tc('backToBeat')}
            </Link>
          </Button>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 rounded-full border border-destructive/30 bg-destructive/10 px-4 py-2 text-destructive">
              <span
                className={`h-2 w-2 rounded-full bg-destructive ${isRecording ? 'animate-pulse' : ''}`}
              />
              <span className="text-xs font-bold uppercase tracking-widest">
                {isRecording ? t('recording') : t('ready')}
              </span>
            </div>
            <div className="flex items-center gap-2 text-2xl font-bold tabular-nums text-foreground">
              <Mic className="h-5 w-5 text-primary" />
              {formatTime(recordingSeconds)}
            </div>
          </div>
        </div>

        {loading ? (
          <RecordingSkeleton />
        ) : error || !beat ? (
          <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
            <CardContent className="flex min-h-90 flex-col items-center justify-center gap-4 p-8 text-center">
              <p className="text-muted-foreground">{error ?? t('notFound')}</p>
              <Button className="gap-2" onClick={loadBeat}>
                <RefreshCcw className="h-4 w-4" />
                {tc('tryAgain')}
              </Button>
            </CardContent>
          </Card>
        ) : submitted ? (
          <SubmissionSuccess
            beat={beat}
            onRecordAnother={() => {
              setSubmitted(false)
              clearTake()
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <main className="space-y-6 lg:col-span-8">
              <section className="relative min-h-105 overflow-hidden rounded-3xl border border-border/40 bg-card/70 p-8 backdrop-blur-sm">
                <div className="absolute inset-0 bg-linear-to-b from-primary/5 to-transparent" />
                <div className="relative flex min-h-90 flex-col items-center justify-center gap-8">
                  <RecordingWaveform active={isRecording} />

                  {takeUrl ? (
                    <div className="w-full max-w-xl space-y-4 rounded-3xl border border-border/40 bg-background/60 p-5 text-center">
                      <p className="font-semibold text-foreground">{t('yourTakeReady')}</p>
                      <audio src={takeUrl} controls className="w-full" />
                      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                        <Button
                          variant="outline"
                          className="gap-2 rounded-full"
                          onClick={clearTake}
                        >
                          <RotateCcw className="h-4 w-4" />
                          {t('retake')}
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button className="gap-2 rounded-full" disabled={submitting}>
                              <Send className="h-4 w-4" />
                              {t('submitEntry')}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-3xl border-border/40 bg-background/95 backdrop-blur-xl">
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t('submitTitle')}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {t('submitDescription')}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t('keepEditing')}</AlertDialogCancel>
                              <AlertDialogAction onClick={submitTake}>
                                {t('submitAction')}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full max-w-2xl space-y-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Button
                          size="lg"
                          variant={mode === 'with-beat' ? 'default' : 'outline'}
                          className="gap-3 rounded-2xl py-7 text-base font-bold"
                          onClick={() => setMode('with-beat')}
                          disabled={isRecording}
                        >
                          <Music2 className="h-5 w-5" />
                          {t('withBeat')}
                        </Button>
                        <Button
                          size="lg"
                          variant={mode === 'vocal-only' ? 'default' : 'outline'}
                          className="gap-3 rounded-2xl py-7 text-base font-bold"
                          onClick={() => setMode('vocal-only')}
                          disabled={isRecording}
                        >
                          <Mic className="h-5 w-5" />
                          {t('noBeat')}
                        </Button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Button
                          size="lg"
                          className="gap-3 rounded-2xl py-7 text-base font-bold shadow-lg shadow-primary/20"
                          onClick={() => startRecording(mode)}
                          disabled={isRecording}
                        >
                          <Play className="h-5 w-5 fill-current" />
                          {t('startRecording')}
                        </Button>
                        <Button
                          size="lg"
                          variant="outline"
                          className="gap-3 rounded-2xl py-7 text-base font-bold"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={isRecording}
                        >
                          <Upload className="h-5 w-5" />
                          {t('uploadFile')}
                        </Button>
                      </div>
                    </div>
                  )}

                  {isRecording && (
                    <Button
                      size="lg"
                      className="gap-3 rounded-full px-12 py-7 text-lg font-bold shadow-lg shadow-primary/20"
                      onClick={stopRecording}
                    >
                      <CircleStop className="h-6 w-6 fill-current" />
                      {t('stopRecording')}
                    </Button>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>
              </section>{' '}
            </main>

            <div className="lg:col-span-4">
              <BeatRecordingInfo beat={beat} durationSeconds={beatDuration} recordingMode={mode} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function SubmissionSuccess({ beat, onRecordAnother }: { beat: Beat; onRecordAnother: () => void }) {
  const t = useTranslations('Challenge.record')

  return (
    <Card className="mx-auto max-w-3xl border-border/40 bg-card/70 backdrop-blur-sm">
      <CardContent className="p-8 text-center md:p-10">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Send className="h-8 w-8" />
        </div>
        <h1 className="text-3xl font-bold text-foreground">{t('successTitle')}</h1>
        <p className="mt-3 text-muted-foreground">{t('successDescription')}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button asChild className="rounded-full">
            <Link href={`/challenge/${beat.id}`}>{t('backToBeatDetail')}</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full">
            <Link href={`/challenge/${beat.id}/leaderboard`}>{t('viewLeaderboard')}</Link>
          </Button>
          <Button variant="ghost" className="rounded-full" onClick={onRecordAnother}>
            {t('recordAnother')}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function RecordingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-8">
        <div className="min-h-105 animate-pulse rounded-3xl border border-border/40 bg-card/70" />
        <div className="grid gap-6 md:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-40 animate-pulse rounded-2xl bg-card/70" />
          ))}
        </div>
      </div>
      <div className="lg:col-span-4">
        <div className="h-125 animate-pulse rounded-3xl bg-card/70" />
      </div>
    </div>
  )
}

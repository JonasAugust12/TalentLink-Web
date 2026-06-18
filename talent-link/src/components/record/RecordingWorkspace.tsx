'use client'

import { useTranslations } from 'next-intl'
import type { ChangeEvent, RefObject } from 'react'
import { CircleStop, Mic, Music2, Play, RotateCcw, Send, Upload } from 'lucide-react'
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
import { Button } from '@/components/ui/button'
import RecordingWaveform from './RecordingWaveform'
import type { RecordingMode } from './recordingHelpers'

interface RecordingWorkspaceProps {
  fileInputRef: RefObject<HTMLInputElement | null>
  isRecording: boolean
  mode: RecordingMode
  submitting: boolean
  takeUrl: string | null
  onClearTake: () => void
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void
  onModeChange: (mode: RecordingMode) => void
  onStartRecording: (mode: RecordingMode) => void
  onStopRecording: () => void
  onSubmitTake: () => void
}

export default function RecordingWorkspace({
  fileInputRef,
  isRecording,
  mode,
  submitting,
  takeUrl,
  onClearTake,
  onFileChange,
  onModeChange,
  onStartRecording,
  onStopRecording,
  onSubmitTake,
}: RecordingWorkspaceProps) {
  const t = useTranslations('Challenge.record')

  return (
    <section className="relative min-h-105 overflow-hidden rounded-3xl border border-border/40 bg-card/70 p-8 backdrop-blur-sm">
      <div className="absolute inset-0 bg-linear-to-b from-primary/5 to-transparent" />
      <div className="relative flex min-h-90 flex-col items-center justify-center gap-8">
        <RecordingWaveform active={isRecording} />

        {takeUrl ? (
          <div className="w-full max-w-xl space-y-4 rounded-3xl border border-border/40 bg-background/60 p-5 text-center">
            <p className="font-semibold text-foreground">{t('yourTakeReady')}</p>
            <audio src={takeUrl} controls className="w-full" />
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button variant="outline" className="gap-2 rounded-full" onClick={onClearTake}>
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
                    <AlertDialogDescription>{t('submitDescription')}</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t('keepEditing')}</AlertDialogCancel>
                    <AlertDialogAction onClick={onSubmitTake}>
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
                onClick={() => onModeChange('with-beat')}
                disabled={isRecording}
              >
                <Music2 className="h-5 w-5" />
                {t('withBeat')}
              </Button>
              <Button
                size="lg"
                variant={mode === 'vocal-only' ? 'default' : 'outline'}
                className="gap-3 rounded-2xl py-7 text-base font-bold"
                onClick={() => onModeChange('vocal-only')}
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
                onClick={() => onStartRecording(mode)}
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
            onClick={onStopRecording}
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
          onChange={onFileChange}
        />
      </div>
    </section>
  )
}

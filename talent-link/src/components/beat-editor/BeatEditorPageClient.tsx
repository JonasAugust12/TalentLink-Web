'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { ArrowLeft, RefreshCcw, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import BeatAudioDropzone from './BeatAudioDropzone'
import BeatCoverDropzone from './BeatCoverDropzone'
import BeatEditorActions from './BeatEditorActions'
import BeatEditorForm from './BeatEditorForm'
import { useBeatEditor } from './useBeatEditor'

interface BeatEditorPageClientProps {
  mode: 'create' | 'edit'
  beatId?: string
}

export default function BeatEditorPageClient({ mode, beatId }: BeatEditorPageClientProps) {
  const t = useTranslations('Challenge.editor')
  const tc = useTranslations('Challenge.common')
  const tt = useTranslations('Challenge.toast')
  const editor = useBeatEditor({
    beatId,
    mode,
    t: {
      audioRequired: tt('audioRequired'),
      beatDeleteError: tt('beatDeleteError'),
      beatDeleteSuccess: tt('beatDeleteSuccess'),
      beatSaveUpdateError: tt('beatSaveUpdateError'),
      beatSaveUploadError: tt('beatSaveUploadError'),
      beatUpdateSuccess: tt('beatUpdateSuccess'),
      beatUploadSuccess: tt('beatUploadSuccess'),
      bpmInvalid: tt('bpmInvalid'),
      deletingBeat: tt('deletingBeat'),
      loadError: t('loadError'),
      savingBeat: tt('savingBeat'),
      titleRequired: tt('titleRequired'),
      uploadingBeat: tt('uploadingBeat'),
    },
  })

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute -right-24 top-0 h-130 w-130 rounded-full bg-primary/15 blur-[140px]" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-130 w-130 rounded-full bg-accent/35 blur-[140px]" />

      <div className="relative z-10 mx-auto w-full max-w-330 px-4 pb-24 pt-28 md:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <Button variant="ghost" asChild className="mb-5 gap-2">
              <Link href={beatId ? `/challenge/${beatId}` : '/challenge/my-challenges'}>
                <ArrowLeft className="h-4 w-4" />
                {t('back')}
              </Link>
            </Button>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/70 px-4 py-2 text-sm font-medium text-primary backdrop-blur-sm">
              <SlidersHorizontal className="h-4 w-4" />
              {t('studioBadge')}
            </div>
            <h1 className="text-4xl font-black tracking-tight text-foreground md:text-6xl">
              {mode === 'create' ? t('uploadNew') : t('editBeat')}
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
              {mode === 'create' ? t('createDescription') : t('editDescription')}
            </p>
          </div>
        </div>

        {editor.loading ? (
          <BeatEditorSkeleton />
        ) : editor.error ? (
          <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
            <CardContent className="flex min-h-80 flex-col items-center justify-center gap-4 p-8 text-center">
              <p className="text-muted-foreground">{editor.error}</p>
              <Button className="gap-2" onClick={editor.loadBeat}>
                <RefreshCcw className="h-4 w-4" />
                {tc('tryAgain')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              {mode === 'create' && (
                <BeatAudioDropzone file={editor.audioFile} onFileChange={editor.setAudioFile} />
              )}
              <BeatCoverDropzone
                file={editor.coverFile}
                previewUrl={editor.coverPreviewUrl}
                onFileChange={editor.setCoverFile}
              />
            </div>
            <div className="space-y-6 lg:col-span-7">
              <BeatEditorForm mode={mode} value={editor.form} onChange={editor.setForm} />
              <BeatEditorActions
                mode={mode}
                beatId={beatId}
                canDelete={editor.canDelete}
                submitting={editor.submitting}
                deleting={editor.deleting}
                onSubmit={editor.handleSubmit}
                onDelete={editor.handleDelete}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function BeatEditorSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-5">
        <div className="h-64 animate-pulse rounded-3xl bg-card/70" />
        <div className="aspect-square animate-pulse rounded-3xl bg-card/70" />
      </div>
      <div className="space-y-6 lg:col-span-7">
        <div className="h-125 animate-pulse rounded-3xl bg-card/70" />
        <div className="h-24 animate-pulse rounded-3xl bg-card/70" />
      </div>
    </div>
  )
}

'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { ArrowLeft, RefreshCcw, SlidersHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { challengeService } from '@/services/challengeService'
import { useAuthStore } from '@/stores/authStore'
import type { Beat, CreateBeatPayload } from '@/types/challenge'
import BeatAudioDropzone from './BeatAudioDropzone'
import BeatCoverDropzone from './BeatCoverDropzone'
import BeatEditorActions from './BeatEditorActions'
import BeatEditorForm, { type BeatEditorFormState, toUpdateBeatPayload } from './BeatEditorForm'

interface BeatEditorPageClientProps {
  mode: 'create' | 'edit'
  beatId?: string
}

const initialForm: BeatEditorFormState = {
  title: '',
  description: '',
  genre: '',
  bpm: '',
  key_signature: '',
  is_active: true,
}

export default function BeatEditorPageClient({ mode, beatId }: BeatEditorPageClientProps) {
  const router = useRouter()
  const t = useTranslations('Challenge.editor')
  const tc = useTranslations('Challenge.common')
  const tt = useTranslations('Challenge.toast')
  const user = useAuthStore((state) => state.user)
  const [beat, setBeat] = useState<Beat | null>(null)
  const [form, setForm] = useState<BeatEditorFormState>(initialForm)
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [coverPreviewUrl, setCoverPreviewUrl] = useState('')
  const [loading, setLoading] = useState(mode === 'edit')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const loadBeat = useCallback(async () => {
    if (mode !== 'edit' || !beatId) return
    setLoading(true)
    setError(null)
    try {
      const response = await challengeService.getBeat(beatId)
      setBeat(response)
      setCoverPreviewUrl(response.cover_image_url || '')
      setForm({
        title: response.title || '',
        description: response.description || '',
        genre: response.genre || '',
        bpm: response.bpm ? String(response.bpm) : '',
        key_signature: response.key_signature || '',
        is_active: response.is_active,
      })
    } catch (err) {
      console.error('Failed to load beat editor data', err)
      setError(t('loadError'))
    } finally {
      setLoading(false)
    }
  }, [beatId, mode, t])

  useEffect(() => {
    loadBeat()
  }, [loadBeat])

  useEffect(() => {
    if (!coverFile) return
    const url = URL.createObjectURL(coverFile)
    setCoverPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [coverFile])

  const canDelete = Boolean(mode === 'edit' && beat && user?.id === beat.creator_id)

  const handleSubmit = async () => {
    const title = form.title.trim()
    if (!title) {
      toast.error(tt('titleRequired'))
      return
    }
    if (mode === 'create' && !audioFile) {
      toast.error(tt('audioRequired'))
      return
    }

    setSubmitting(true)
    const toastId = toast.loading(mode === 'create' ? tt('uploadingBeat') : tt('savingBeat'))
    try {
      if (mode === 'create') {
        const payload: CreateBeatPayload = {
          audio: audioFile as File,
          title,
          description: form.description.trim(),
          genre: form.genre.trim(),
          bpm: form.bpm ? Number(form.bpm) : undefined,
          key_signature: form.key_signature.trim(),
          cover_image: coverFile ?? undefined,
        }
        const created = await challengeService.createBeat(payload)
        toast.success(tt('beatUploadSuccess'), { id: toastId })
        router.push(`/challenge/${created.id}`)
      } else if (beatId) {
        const updated = await challengeService.updateBeat(beatId, toUpdateBeatPayload(form))
        toast.success(tt('beatUpdateSuccess'), { id: toastId })
        router.push(`/challenge/${updated.id}`)
      }
    } catch (err) {
      console.error('Failed to save beat', err)
      toast.error(mode === 'create' ? tt('beatSaveUploadError') : tt('beatSaveUpdateError'), {
        id: toastId,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!beat) return
    setDeleting(true)
    const toastId = toast.loading(tt('deletingBeat'))
    try {
      await challengeService.deleteBeat(beat.id)
      toast.success(tt('beatDeleteSuccess'), { id: toastId })
      router.push('/challenge/my-challenges')
    } catch (err) {
      console.error('Failed to delete beat', err)
      toast.error(tt('beatDeleteError'), { id: toastId })
    } finally {
      setDeleting(false)
    }
  }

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

        {loading ? (
          <BeatEditorSkeleton />
        ) : error ? (
          <Card className="border-border/40 bg-card/70 backdrop-blur-sm">
            <CardContent className="flex min-h-80 flex-col items-center justify-center gap-4 p-8 text-center">
              <p className="text-muted-foreground">{error}</p>
              <Button className="gap-2" onClick={loadBeat}>
                <RefreshCcw className="h-4 w-4" />
                {tc('tryAgain')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-5">
              {mode === 'create' && (
                <BeatAudioDropzone file={audioFile} onFileChange={setAudioFile} />
              )}
              <BeatCoverDropzone
                file={coverFile}
                previewUrl={coverPreviewUrl}
                onFileChange={setCoverFile}
              />
            </div>
            <div className="space-y-6 lg:col-span-7">
              <BeatEditorForm mode={mode} value={form} onChange={setForm} />
              <BeatEditorActions
                mode={mode}
                beatId={beatId}
                canDelete={canDelete}
                submitting={submitting}
                deleting={deleting}
                onSubmit={handleSubmit}
                onDelete={handleDelete}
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

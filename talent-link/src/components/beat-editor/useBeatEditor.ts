'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { challengeService } from '@/services/challengeService'
import { useAuthStore } from '@/stores/authStore'
import type { Beat } from '@/types/challenge'

import {
  canDeleteBeat,
  getBeatEditorFormFromBeat,
  getCreateBeatPayload,
  getUpdateBeatPayload,
  initialBeatEditorForm,
  validateBeatEditorForm,
  type BeatEditorFormState,
} from './beatEditorHelpers'

interface UseBeatEditorOptions {
  beatId?: string
  mode: 'create' | 'edit'
  t: {
    audioRequired: string
    beatDeleteError: string
    beatDeleteSuccess: string
    beatSaveUpdateError: string
    beatSaveUploadError: string
    beatUpdateSuccess: string
    beatUploadSuccess: string
    bpmInvalid: string
    deletingBeat: string
    loadError: string
    savingBeat: string
    titleRequired: string
    uploadingBeat: string
  }
}

export function useBeatEditor({ beatId, mode, t }: UseBeatEditorOptions) {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [beat, setBeat] = useState<Beat | null>(null)
  const [form, setForm] = useState<BeatEditorFormState>(initialBeatEditorForm)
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
      setForm(getBeatEditorFormFromBeat(response))
    } catch (err) {
      console.error('Failed to load beat editor data', err)
      setError(t.loadError)
    } finally {
      setLoading(false)
    }
  }, [beatId, mode, t.loadError])

  useEffect(() => {
    void loadBeat()
  }, [loadBeat])

  useEffect(() => {
    if (!coverFile) return

    const url = URL.createObjectURL(coverFile)
    setCoverPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [coverFile])

  const handleSubmit = async () => {
    const validationError = validateBeatEditorForm({ audioFile, form, mode })

    if (validationError) {
      toast.error(t[validationError])
      return
    }

    setSubmitting(true)
    const toastId = toast.loading(mode === 'create' ? t.uploadingBeat : t.savingBeat)

    try {
      if (mode === 'create') {
        const created = await challengeService.createBeat(
          getCreateBeatPayload({
            audioFile: audioFile as File,
            coverFile,
            form,
          }),
        )
        toast.success(t.beatUploadSuccess, { id: toastId })
        router.push(`/challenge/${created.id}`)
      } else if (beatId) {
        const updated = await challengeService.updateBeat(beatId, getUpdateBeatPayload(form))
        toast.success(t.beatUpdateSuccess, { id: toastId })
        router.push(`/challenge/${updated.id}`)
      }
    } catch (err) {
      console.error('Failed to save beat', err)
      toast.error(mode === 'create' ? t.beatSaveUploadError : t.beatSaveUpdateError, {
        id: toastId,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!beat) return

    setDeleting(true)
    const toastId = toast.loading(t.deletingBeat)

    try {
      await challengeService.deleteBeat(beat.id)
      toast.success(t.beatDeleteSuccess, { id: toastId })
      router.push('/challenge/my-challenges')
    } catch (err) {
      console.error('Failed to delete beat', err)
      toast.error(t.beatDeleteError, { id: toastId })
    } finally {
      setDeleting(false)
    }
  }

  return {
    audioFile,
    canDelete: canDeleteBeat({ beat, mode, userId: user?.id }),
    coverFile,
    coverPreviewUrl,
    deleting,
    error,
    form,
    handleDelete,
    handleSubmit,
    loadBeat,
    loading,
    setAudioFile,
    setCoverFile,
    setForm,
    submitting,
  }
}

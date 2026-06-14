'use client'

import { useCallback, useState, type ChangeEvent } from 'react'

import type { Media } from '@/types/media'

interface UseProfileGalleryOptions {
  deleteMedia: (id: string) => Promise<void>
  onDeleteError: (error: unknown) => void
  onDeleteSuccess: () => void
  onUploadError: (error: unknown) => void
  onUploadSuccess: (count: number) => void
  uploadMedia: (file: File) => Promise<Media>
}

export function useProfileGallery({
  deleteMedia,
  onDeleteError,
  onDeleteSuccess,
  onUploadError,
  onUploadSuccess,
  uploadMedia,
}: UseProfileGalleryOptions) {
  const [gallery, setGallery] = useState<Media[]>([])
  const [uploadingGallery, setUploadingGallery] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [mediaToDelete, setMediaToDelete] = useState<string | null>(null)

  const handleAddGallery = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files ?? [])
      if (!files.length) return

      try {
        setUploadingGallery(true)
        const uploadedMedia: Media[] = []

        for (const file of files) {
          uploadedMedia.push(await uploadMedia(file))
        }

        setGallery((current) => [...uploadedMedia.reverse(), ...current])
        onUploadSuccess(files.length)
      } catch (error) {
        onUploadError(error)
      } finally {
        setUploadingGallery(false)
        event.target.value = ''
      }
    },
    [onUploadError, onUploadSuccess, uploadMedia],
  )

  const requestDeleteMedia = useCallback((id: string) => {
    setMediaToDelete(id)
    setDeleteDialogOpen(true)
  }, [])

  const handleDeleteDialogOpenChange = useCallback((open: boolean) => {
    setDeleteDialogOpen(open)
    if (!open) {
      setMediaToDelete(null)
    }
  }, [])

  const confirmDeleteMedia = useCallback(async () => {
    if (!mediaToDelete) return

    const id = mediaToDelete
    const previousGallery = gallery
    setDeletingId(id)
    setGallery((current) => current.filter((media) => media.id !== id))
    setDeleteDialogOpen(false)
    setMediaToDelete(null)

    try {
      await deleteMedia(id)
      onDeleteSuccess()
    } catch (error) {
      setGallery(previousGallery)
      onDeleteError(error)
    } finally {
      setDeletingId(null)
    }
  }, [deleteMedia, gallery, mediaToDelete, onDeleteError, onDeleteSuccess])

  return {
    confirmDeleteMedia,
    deleteDialogOpen,
    deletingId,
    gallery,
    handleAddGallery,
    handleDeleteDialogOpenChange,
    requestDeleteMedia,
    setGallery,
    uploadingGallery,
  }
}

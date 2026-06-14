'use client'

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type MutableRefObject,
} from 'react'

import { validateProfileImageFile } from './profileEditorHelpers'

type ProfileImageType = 'avatar' | 'cover'

interface UseProfileImageEditorOptions {
  avatarMaxSizeMB?: number
  coverMaxSizeMB?: number
  onValidationError: (message: string) => void
}

function revokeObjectUrl(ref: MutableRefObject<string | null>) {
  if (ref.current) {
    URL.revokeObjectURL(ref.current)
    ref.current = null
  }
}

export function useProfileImageEditor({
  avatarMaxSizeMB = 5,
  coverMaxSizeMB = 10,
  onValidationError,
}: UseProfileImageEditorOptions) {
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null)
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null)
  const [cropperOpen, setCropperOpen] = useState(false)
  const [croppingImage, setCroppingImage] = useState<string | null>(null)
  const [cropType, setCropType] = useState<ProfileImageType | null>(null)

  const avatarPreviewRef = useRef<string | null>(null)
  const coverPreviewRef = useRef<string | null>(null)
  const croppingImageRef = useRef<string | null>(null)

  const clearCropState = useCallback(() => {
    revokeObjectUrl(croppingImageRef)
    setCroppingImage(null)
    setCropType(null)
  }, [])

  const handleCropperOpenChange = useCallback(
    (open: boolean) => {
      setCropperOpen(open)
      if (!open) {
        clearCropState()
      }
    },
    [clearCropState],
  )

  const openCropper = useCallback(
    (file: File, type: ProfileImageType) => {
      const maxSizeMB = type === 'avatar' ? avatarMaxSizeMB : coverMaxSizeMB
      if (!validateProfileImageFile(file, maxSizeMB, type, onValidationError)) return

      revokeObjectUrl(croppingImageRef)
      const objectUrl = URL.createObjectURL(file)
      croppingImageRef.current = objectUrl
      setCroppingImage(objectUrl)
      setCropType(type)
      setCropperOpen(true)
    },
    [avatarMaxSizeMB, coverMaxSizeMB, onValidationError],
  )

  const handleImageFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>, type: ProfileImageType) => {
      const file = event.target.files?.[0]
      if (file) {
        openCropper(file, type)
      }
      event.target.value = ''
    },
    [openCropper],
  )

  const handleAvatarFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => handleImageFileChange(event, 'avatar'),
    [handleImageFileChange],
  )

  const handleCoverFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => handleImageFileChange(event, 'cover'),
    [handleImageFileChange],
  )

  const handleCropComplete = useCallback(
    (croppedBlob: Blob) => {
      if (!cropType) return

      const file = new File([croppedBlob], 'cropped-image.jpg', { type: 'image/jpeg' })
      const previewUrl = URL.createObjectURL(file)

      if (cropType === 'avatar') {
        revokeObjectUrl(avatarPreviewRef)
        avatarPreviewRef.current = previewUrl
        setAvatarFile(file)
        setAvatarPreviewUrl(previewUrl)
      } else {
        revokeObjectUrl(coverPreviewRef)
        coverPreviewRef.current = previewUrl
        setCoverFile(file)
        setCoverPreviewUrl(previewUrl)
      }

      setCropperOpen(false)
      clearCropState()
    },
    [clearCropState, cropType],
  )

  const resetPendingImages = useCallback(() => {
    revokeObjectUrl(avatarPreviewRef)
    revokeObjectUrl(coverPreviewRef)
    setAvatarFile(null)
    setCoverFile(null)
    setAvatarPreviewUrl(null)
    setCoverPreviewUrl(null)
  }, [])

  useEffect(
    () => () => {
      revokeObjectUrl(avatarPreviewRef)
      revokeObjectUrl(coverPreviewRef)
      revokeObjectUrl(croppingImageRef)
    },
    [],
  )

  return {
    avatarFile,
    avatarPreviewUrl,
    coverFile,
    coverPreviewUrl,
    cropType,
    cropperOpen,
    croppingImage,
    handleAvatarFileChange,
    handleCoverFileChange,
    handleCropComplete,
    handleCropperOpenChange,
    resetPendingImages,
  }
}

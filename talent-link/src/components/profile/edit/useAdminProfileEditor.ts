'use client'

import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { adminService } from '@/services/adminService'
import { userService } from '@/services/userService'
import { videoService } from '@/services/videoService'
import type { AdminUser } from '@/types/admin'
import type { Experience } from '@/types/experience'
import type { User } from '@/types/user'
import type { VideoItem } from '@/types/video'

import type { ArtistExperienceForm } from './ArtistExperienceTab'
import {
  addGenreFallbackToExperience,
  createEmptyExperienceForm,
  getAdminProfileInitialForms,
  getBasicProfilePayload,
  getContactProfilePayload,
  getExperienceCreatePayload,
  getProfileEditorErrorMessage as getErrorMessage,
  getProfileGenreNames,
  getSocialProfilePayload,
  mapGenresToOptions,
} from './profileEditorHelpers'
import { useArtistProfileForms } from './useArtistProfileForms'
import { useProfileGallery } from './useProfileGallery'
import { useProfileImageEditor } from './useProfileImageEditor'

interface UseAdminProfileEditorOptions {
  onUpdate: () => void
  targetUser: AdminUser
  tLoadError: string
}

export function useAdminProfileEditor({
  onUpdate,
  targetUser,
  tLoadError,
}: UseAdminProfileEditorOptions) {
  const [loading, setLoading] = useState(true)
  const [me, setMe] = useState<User | null>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  const [cacheBust, setCacheBust] = useState<number>(Date.now())
  const [videos, setVideos] = useState<VideoItem[]>([])
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [savingBasic, setSavingBasic] = useState(false)
  const [savingImages, setSavingImages] = useState(false)
  const [savingContact, setSavingContact] = useState(false)
  const [savingSocial, setSavingSocial] = useState(false)
  const [savingExp, setSavingExp] = useState(false)
  const [availableGenres, setAvailableGenres] = useState<{ label: string; value: string }[]>([])
  const [expForm, setExpForm] = useState<ArtistExperienceForm>(createEmptyExperienceForm)

  const imageEditor = useProfileImageEditor({ onValidationError: toast.error })
  const { avatarFile, coverFile, resetPendingImages } = imageEditor

  const galleryEditor = useProfileGallery({
    deleteMedia: (mediaId) => adminService.deleteUserMedia(targetUser.id, mediaId),
    uploadMedia: (file) => adminService.uploadUserMedia(targetUser.id, file),
    onUploadSuccess: (count) => {
      toast.success(`Uploaded ${count} images`)
      window.dispatchEvent(new CustomEvent('profile:updated', { detail: { what: 'media:add' } }))
    },
    onUploadError: (error) => {
      toast.error(getErrorMessage(error, 'Failed to upload images'))
    },
    onDeleteSuccess: () => {
      toast.success('Image deleted')
      window.dispatchEvent(new CustomEvent('profile:updated', { detail: { what: 'media:delete' } }))
    },
    onDeleteError: (error) => {
      toast.error(getErrorMessage(error, 'Failed to delete image'))
    },
  })
  const { setGallery } = galleryEditor

  const {
    commitBasic,
    commitContact,
    commitSocial,
    formBasic,
    formContact,
    formSocial,
    hasBasicChanges,
    hasContactChanges,
    hasGenreChanges,
    hasSocialChanges,
    hydrateForms,
    onBasicChange,
    onContactChange,
    onSocialChange,
    setGenres,
  } = useArtistProfileForms()

  useEffect(() => {
    const loadInitial = async () => {
      try {
        setLoading(true)
        setMe(targetUser)
        hydrateForms(getAdminProfileInitialForms(targetUser))
        setAvatarUrl(targetUser.avatar_url || null)
        setCoverUrl(targetUser.cover_url || null)

        const [mediaRes, experienceRes, videoRes, genreRes] = await Promise.all([
          adminService
            .getUserMediaByUsername(targetUser.username)
            .catch(() => ({ media: [], total: 0 })),
          userService.listUserExperiences(targetUser.username).catch(() => []),
          videoService.getUserVideos(targetUser.username).catch(() => ({ items: [], total: 0 })),
          userService.getGenres().catch(() => []),
        ])

        setGallery((mediaRes.media ?? []).filter((media) => media.media_type === 'portfolio'))
        setExperiences(experienceRes)
        setVideos(videoRes.items)
        setAvailableGenres(mapGenresToOptions(genreRes))
      } catch (error) {
        console.error(error)
        toast.error(tLoadError)
      } finally {
        setLoading(false)
      }
    }

    void loadInitial()
  }, [hydrateForms, setGallery, tLoadError, targetUser])

  const handleSaveBasic = async (event?: FormEvent) => {
    event?.preventDefault()
    if (!hasBasicChanges) return

    try {
      setSavingBasic(true)
      const updated = await adminService.updateUserProfile(
        targetUser.id,
        getBasicProfilePayload(formBasic),
      )
      let savedGenres = formBasic.genres

      if (hasGenreChanges && me?.id) {
        await adminService.updateUserGenres(targetUser.id, formBasic.genres)
        savedGenres = formBasic.genres
        onUpdate()
      }

      toast.success('Basic information saved')
      setMe((prev) => (prev ? { ...prev, ...updated } : prev))
      onUpdate()

      commitBasic({
        brief_bio: updated.brief_bio ?? '',
        city: updated.city ?? '',
        country: updated.country ?? '',
        detail_bio: updated.detail_bio ?? '',
        display_name: updated.display_name ?? '',
        genres: savedGenres,
      })
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, 'Update failed'))
    } finally {
      setSavingBasic(false)
    }
  }

  const handleSaveImages = async () => {
    try {
      setSavingImages(true)
      let changed = false
      let newAvatarUrl = avatarUrl
      let newCoverUrl = coverUrl

      if (avatarFile) {
        newAvatarUrl = await adminService.uploadUserAvatar(targetUser.id, avatarFile)
        changed = true
      }

      if (coverFile) {
        newCoverUrl = await adminService.uploadUserCover(targetUser.id, coverFile)
        changed = true
      }

      if (changed) {
        toast.success('Profile images updated')
        resetPendingImages()
        setCacheBust(Date.now())
        setAvatarUrl(newAvatarUrl)
        setCoverUrl(newCoverUrl)
        onUpdate()
        window.dispatchEvent(
          new CustomEvent('profile:updated', { detail: { what: 'avatar:cover' } }),
        )
      } else {
        toast.message('No image changes')
      }
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, 'Failed to save images'))
    } finally {
      setSavingImages(false)
    }
  }

  const handleSaveContact = async () => {
    if (!hasContactChanges) return

    try {
      setSavingContact(true)
      const updated = await adminService.updateUserProfile(
        targetUser.id,
        getContactProfilePayload(formContact),
      )
      toast.success('Contact information saved')
      commitContact({
        email: updated.email ?? formContact.email,
        phone_number: updated.phone_number ?? formContact.phone_number,
      })
      window.dispatchEvent(new CustomEvent('profile:updated', { detail: { what: 'contact' } }))
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, 'Failed to update contact'))
    } finally {
      setSavingContact(false)
    }
  }

  const handleSaveSocial = async () => {
    if (!hasSocialChanges) return

    try {
      setSavingSocial(true)
      const updated = await adminService.updateUserProfile(
        targetUser.id,
        getSocialProfilePayload(formSocial),
      )
      toast.success('Social media links saved')
      commitSocial({
        facebook_url: updated.facebook_url ?? formSocial.facebook_url,
        instagram_url: updated.instagram_url ?? formSocial.instagram_url,
        youtube_url: updated.youtube_url ?? formSocial.youtube_url,
      })
      window.dispatchEvent(new CustomEvent('profile:updated', { detail: { what: 'social' } }))
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, 'Failed to update social media'))
    } finally {
      setSavingSocial(false)
    }
  }

  const handleSaveExperience = async () => {
    if (!targetUser.id) {
      toast.error('You need to log in')
      return
    }

    if (!expForm.description.trim() && !expForm.title.trim()) {
      toast.error('Enter at least a description or specialty')
      return
    }

    try {
      setSavingExp(true)
      const created = await adminService.createUserExperience(
        targetUser.id,
        getExperienceCreatePayload(expForm),
      )
      const experience = addGenreFallbackToExperience(created, expForm.genres)

      setExperiences((current) => [experience, ...current])
      toast.success('Experience added')
      setExpForm(createEmptyExperienceForm())
      window.dispatchEvent(new CustomEvent('profile:updated', { detail: { what: 'experience' } }))
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, 'Failed to save experience'))
    } finally {
      setSavingExp(false)
    }
  }

  const genresToRender = useMemo(() => {
    if (me?.genres && me.genres.length > 0) {
      return getProfileGenreNames(me.genres)
    }

    return formBasic.genres
  }, [formBasic.genres, me?.genres])

  return {
    availableGenres,
    cacheBust,
    experiences,
    expForm,
    formBasic,
    formContact,
    formSocial,
    galleryEditor,
    genresToRender,
    handleSaveBasic,
    handleSaveContact,
    handleSaveExperience,
    handleSaveImages,
    handleSaveSocial,
    hasBasicChanges,
    hasContactChanges,
    hasSocialChanges,
    heroName: me?.display_name || me?.username || 'Artist',
    imageEditor,
    loading,
    media: {
      avatarUrl,
      coverUrl,
      hasPendingImages: Boolean(avatarFile || coverFile),
    },
    saving: {
      basic: savingBasic,
      contact: savingContact,
      experience: savingExp,
      images: savingImages,
      social: savingSocial,
    },
    setExpForm,
    setGenres,
    videos,
    onBasicChange,
    onContactChange,
    onSocialChange,
  }
}

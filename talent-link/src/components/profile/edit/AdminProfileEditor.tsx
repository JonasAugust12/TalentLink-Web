'use client'

import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'

import { Tabs, TabsContent } from '@/components/ui/tabs'
import type { Option } from '@/components/ui/multi-select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import type { User } from '@/types/user'
import type { AdminUser } from '@/types/admin'
import type { Experience } from '@/types/experience'
import { adminService } from '@/services/adminService'
import { userService } from '@/services/userService'
import { videoService } from '@/services/videoService'
import type { VideoItem } from '@/types/video'
import ImageCropper from '@/components/common/ImageCropper'
import { getArtistProfileTabs } from './profileEditorConfig'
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
import { useProfileImageEditor } from './useProfileImageEditor'
import { useProfileGallery } from './useProfileGallery'
import { useArtistProfileForms } from './useArtistProfileForms'
import { ArtistProfileContactTab } from './ArtistProfileContactTab'
import { ArtistExperienceTab, type ArtistExperienceForm } from './ArtistExperienceTab'
import { ArtistProfileOverviewTab } from './ArtistProfileOverviewTab'
import { ArtistVideoPortfolioSection } from './ArtistVideoPortfolioSection'
import { ProfileEditorLoadingState } from './ProfileEditorLoadingState'
import { ProfileEditorPhotosTab } from './ProfileEditorPhotosTab'
import { ProfileEditorTabsList } from './ProfileEditorTabsList'

export default function AdminProfileEditor({
  targetUser,
  onUpdate,
}: {
  targetUser: AdminUser
  onUpdate: () => void
}) {
  const t = useTranslations('Settings')
  const tCommon = useTranslations('Common')
  const tProfile = useTranslations('Profile')

  const [loading, setLoading] = useState(true)

  const [me, setMe] = useState<User | null>(null)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  const [cacheBust, setCacheBust] = useState<number>(Date.now())
  const [videos, setVideos] = useState<VideoItem[]>([])
  const [experiences, setExperiences] = useState<Experience[]>([])

  const {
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
  } = useProfileImageEditor({ onValidationError: toast.error })

  const {
    confirmDeleteMedia,
    deleteDialogOpen,
    deletingId,
    gallery,
    handleAddGallery,
    handleDeleteDialogOpenChange,
    requestDeleteMedia,
    setGallery,
    uploadingGallery,
  } = useProfileGallery({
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

  const [savingBasic, setSavingBasic] = useState(false)
  const [savingImages, setSavingImages] = useState(false)
  const [savingContact, setSavingContact] = useState(false)
  const [savingSocial, setSavingSocial] = useState(false)
  const [savingExp, setSavingExp] = useState(false)
  const [availableGenres, setAvailableGenres] = useState<Option[]>([])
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

  const [expForm, setExpForm] = useState<ArtistExperienceForm>(createEmptyExperienceForm)

  const heroName = me?.display_name || me?.username || 'Artist'

  useEffect(() => {
    const loadInitial = async () => {
      try {
        setLoading(true)
        if (targetUser) {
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
        }
      } catch (error) {
        console.error(error)
        toast.error(t('profile.loadError'))
      } finally {
        setLoading(false)
      }
    }
    loadInitial()
  }, [hydrateForms, setGallery, t, targetUser])

  const handleSaveBasic = async (event?: React.FormEvent) => {
    event?.preventDefault()
    if (!hasBasicChanges) return

    try {
      setSavingBasic(true)

      // Save basic info (excluding genres)
      const payload = getBasicProfilePayload(formBasic)
      const updated = await adminService.updateUserProfile(targetUser.id, payload)
      let savedGenres = formBasic.genres

      if (hasGenreChanges) {
        if (me?.id) {
          await adminService.updateUserGenres(targetUser.id, formBasic.genres)
          savedGenres = formBasic.genres
          onUpdate()
        }
      }

      toast.success('Basic information saved')
      setMe((prev) => (prev ? { ...prev, ...updated } : prev))

      // Sync with global auth store
      onUpdate()

      commitBasic({
        display_name: updated.display_name ?? '',
        brief_bio: updated.brief_bio ?? '',
        detail_bio: updated.detail_bio ?? '',
        city: updated.city ?? '',
        country: updated.country ?? '',
        genres: savedGenres,
      })
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Update failed')
      toast.error(message)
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

        // Update local state with returned URLs
        setAvatarUrl(newAvatarUrl)
        setCoverUrl(newCoverUrl)

        // Sync with global auth store
        onUpdate()

        window.dispatchEvent(
          new CustomEvent('profile:updated', { detail: { what: 'avatar:cover' } }),
        )
      } else {
        toast.message('No image changes')
      }
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Failed to save images')
      toast.error(message)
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
      const newContact = {
        email: updated.email ?? formContact.email,
        phone_number: updated.phone_number ?? formContact.phone_number,
      }
      commitContact(newContact)
      window.dispatchEvent(new CustomEvent('profile:updated', { detail: { what: 'contact' } }))
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Failed to update contact')
      toast.error(message)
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
      const newSocial = {
        youtube_url: updated.youtube_url ?? formSocial.youtube_url,
        instagram_url: updated.instagram_url ?? formSocial.instagram_url,
        facebook_url: updated.facebook_url ?? formSocial.facebook_url,
      }
      commitSocial(newSocial)
      window.dispatchEvent(new CustomEvent('profile:updated', { detail: { what: 'social' } }))
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Failed to update social media')
      toast.error(message)
    } finally {
      setSavingSocial(false)
    }
  }

  const handleSaveExperience = async () => {
    if (!targetUser?.id) {
      toast.error('You need to log in')
      return
    }
    if (!expForm.description.trim() && !expForm.title.trim()) {
      toast.error('Enter at least a description or specialty')
      return
    }
    try {
      setSavingExp(true)

      const payload = getExperienceCreatePayload(expForm)
      const created = await adminService.createUserExperience(targetUser.id, payload)
      const experience = addGenreFallbackToExperience(created, expForm.genres)

      setExperiences((current) => [experience, ...current])
      toast.success('Experience added')
      setExpForm(createEmptyExperienceForm())
      window.dispatchEvent(new CustomEvent('profile:updated', { detail: { what: 'experience' } }))
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Failed to save experience')
      toast.error(message)
    } finally {
      setSavingExp(false)
    }
  }

  const genresToRender = useMemo(() => {
    // Use actual genres from the user profile, following ArtistProfileView pattern
    if (me?.genres && me.genres.length > 0) {
      return getProfileGenreNames(me.genres)
    }
    return formBasic.genres
  }, [me?.genres, formBasic.genres])

  if (loading) {
    return (
      <div className="w-full">
        <ProfileEditorLoadingState tabs={getArtistProfileTabs(t)} />
      </div>
    )
  }

  return (
    <div className="w-full relative">
      <div className="space-y-8">
        <Tabs defaultValue="overview" className="space-y-8">
          <ProfileEditorTabsList tabs={getArtistProfileTabs(t)} />

          <ArtistProfileOverviewTab
            avatarPreviewUrl={avatarPreviewUrl}
            avatarUrl={avatarUrl}
            availableGenres={availableGenres}
            cacheBust={cacheBust}
            coverPreviewUrl={coverPreviewUrl}
            coverUrl={coverUrl}
            form={formBasic}
            genres={genresToRender}
            hasBasicChanges={hasBasicChanges}
            hasPendingImages={Boolean(avatarFile || coverFile)}
            name={heroName}
            onAvatarFileChange={handleAvatarFileChange}
            onBasicChange={onBasicChange}
            onCoverFileChange={handleCoverFileChange}
            onGenresChange={setGenres}
            onSaveBasic={handleSaveBasic}
            onSaveImages={handleSaveImages}
            savingBasic={savingBasic}
            savingImages={savingImages}
          />

          <TabsContent value="media" className="space-y-8">
            <ProfileEditorPhotosTab
              avatarPreviewUrl={avatarPreviewUrl}
              avatarUrl={avatarUrl}
              cacheBust={cacheBust}
              coverPreviewUrl={coverPreviewUrl}
              coverUrl={coverUrl}
              deletingId={deletingId}
              emptyGalleryText={tProfile('editor.noPhotos')}
              gallery={gallery}
              galleryDescription={tProfile('editor.photoGalleryArtistDesc')}
              hasPendingImages={Boolean(avatarFile || coverFile)}
              onAddGallery={handleAddGallery}
              onAvatarFileChange={handleAvatarFileChange}
              onCoverFileChange={handleCoverFileChange}
              onDeleteMedia={requestDeleteMedia}
              onSaveImages={handleSaveImages}
              savingImages={savingImages}
              uploadingGallery={uploadingGallery}
            />

            <ArtistVideoPortfolioSection
              canAdd={false}
              canDelete={false}
              canEdit={false}
              locale={tCommon('locale')}
              videos={videos}
            />
          </TabsContent>

          <ArtistExperienceTab
            availableGenres={availableGenres}
            canDelete={false}
            canEdit={false}
            deletingId={null}
            experiences={experiences}
            form={expForm}
            locale={tCommon('locale')}
            onCancelEdit={() => undefined}
            onDelete={() => undefined}
            onEdit={() => undefined}
            onFormChange={(changes) => setExpForm((current) => ({ ...current, ...changes }))}
            onSave={handleSaveExperience}
            saving={savingExp}
          />

          <ArtistProfileContactTab
            contact={formContact}
            hasContactChanges={hasContactChanges}
            hasSocialChanges={hasSocialChanges}
            onContactChange={onContactChange}
            onSaveContact={handleSaveContact}
            onSaveSocial={handleSaveSocial}
            onSocialChange={onSocialChange}
            savingContact={savingContact}
            savingSocial={savingSocial}
            social={formSocial}
          />
        </Tabs>

        <AlertDialog open={deleteDialogOpen} onOpenChange={handleDeleteDialogOpenChange}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{tProfile('editor.deleteImageTitle')}</AlertDialogTitle>
              <AlertDialogDescription>{tProfile('editor.deleteImageDesc')}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDeleteMedia}>
                {tCommon('delete')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <ImageCropper
          open={cropperOpen}
          onOpenChange={handleCropperOpenChange}
          image={croppingImage}
          onCropComplete={handleCropComplete}
          aspectRatio={cropType === 'avatar' ? 1 : 16 / 5} // 16:5 ratio for cover
          title={cropType === 'avatar' ? 'Crop Avatar' : 'Crop Cover Photo'}
        />
      </div>
    </div>
  )
}

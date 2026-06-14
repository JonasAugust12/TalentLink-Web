'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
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
import type { Experience } from '@/types/experience'
import { userService } from '@/services/userService'
import { videoService } from '@/services/videoService'
import type { VideoItem } from '@/types/video'
import VideoModal from '@/components/portfolio/VideoModal'
import ImageCropper from '@/components/common/ImageCropper'
import { useAuth } from '@/hooks/useAuth'
import { getArtistProfileTabs } from './profileEditorConfig'
import {
  formatProfileDateForApi,
  formatProfileDateForInput,
  getProfileEditorErrorMessage as getErrorMessage,
} from './profileEditorHelpers'
import { useProfileImageEditor } from './useProfileImageEditor'
import { useProfileGallery } from './useProfileGallery'
import { ArtistProfileContactTab } from './ArtistProfileContactTab'
import { ArtistExperienceTab, type ArtistExperienceForm } from './ArtistExperienceTab'
import { ArtistProfileOverviewTab } from './ArtistProfileOverviewTab'
import { ArtistVideoPortfolioSection } from './ArtistVideoPortfolioSection'
import { ProfileEditorLoadingState } from './ProfileEditorLoadingState'
import { ProfileEditorPhotosTab } from './ProfileEditorPhotosTab'
import { ProfileEditorShell } from './ProfileEditorShell'
import { ProfileEditorTabsList } from './ProfileEditorTabsList'

export default function ArtistProfileEditor() {
  const t = useTranslations('Settings')
  const tCommon = useTranslations('Common')
  const tProfile = useTranslations('Profile')
  const { fetchUser } = useAuth()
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

  const [deleteExpDialogOpen, setDeleteExpDialogOpen] = useState(false)
  const [expToDelete, setExpToDelete] = useState<string | null>(null)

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
    deleteMedia: userService.deleteMedia,
    uploadMedia: userService.uploadMedia,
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

  const [openAddVideo, setOpenAddVideo] = useState(false)
  const [editVideoData, setEditVideoData] = useState<{ id: string; title: string } | null>(null)
  const [openEditVideo, setOpenEditVideo] = useState(false)

  const [savingBasic, setSavingBasic] = useState(false)
  const [savingImages, setSavingImages] = useState(false)
  const [savingContact, setSavingContact] = useState(false)
  const [savingSocial, setSavingSocial] = useState(false)
  const [savingExp, setSavingExp] = useState(false)
  const [deletingExpId, setDeletingExpId] = useState<string | null>(null)
  const [availableGenres, setAvailableGenres] = useState<Option[]>([])

  // Initial values for change detection
  const [initialFormBasic, setInitialFormBasic] = useState({
    display_name: '',
    brief_bio: '',
    detail_bio: '',
    city: '',
    country: '',
    genres: [] as string[],
  })

  const [initialFormContact, setInitialFormContact] = useState({
    email: '',
    phone_number: '',
  })

  const [initialFormSocial, setInitialFormSocial] = useState({
    youtube_url: '',
    instagram_url: '',
    facebook_url: '',
  })

  const [formBasic, setFormBasic] = useState({
    display_name: '',
    brief_bio: '',
    detail_bio: '',
    city: '',
    country: '',
    genres: [] as string[],
  })

  const [formContact, setFormContact] = useState({
    email: '',
    phone_number: '',
  })

  const [formSocial, setFormSocial] = useState({
    youtube_url: '',
    instagram_url: '',
    facebook_url: '',
  })

  const [expForm, setExpForm] = useState<ArtistExperienceForm>({
    title: '',
    description: '',
    portfolio_url: '',
    start_date: '',
    end_date: '',
    genres: [],
  })

  const heroName = me?.display_name || me?.username || 'Artist'

  useEffect(() => {
    const loadInitial = async () => {
      try {
        setLoading(true)
        const meRes = await userService.getMe().catch(() => null)
        if (meRes) {
          setMe(meRes)
          const normalizedGenres = (meRes.genres ?? []).map((genre) => genre.name).filter(Boolean)
          const basicData = {
            display_name: meRes.display_name ?? '',
            brief_bio: meRes.brief_bio ?? '',
            detail_bio: meRes.detail_bio ?? '',
            city: meRes.city ?? '',
            country: meRes.country ?? '',
            genres: normalizedGenres,
          }
          const contactData = {
            email: meRes.email ?? '',
            phone_number: meRes.phone_number ?? '',
          }
          const socialData = {
            youtube_url: meRes.youtube_url ?? '',
            instagram_url: meRes.instagram_url ?? '',
            facebook_url: meRes.facebook_url ?? '',
          }
          setInitialFormBasic(basicData)
          setInitialFormContact(contactData)
          setInitialFormSocial(socialData)
          setFormBasic(basicData)
          setFormContact(contactData)
          setFormSocial(socialData)
          try {
            const exps = await userService.listUserExperiences(meRes.username)
            setExperiences(exps || [])
          } catch {
            setExperiences([])
          }
          if (meRes.username) {
            const videoRes = await videoService.getUserVideos(meRes.username)
            setVideos(videoRes.items)
          }
        }
        const [mediaRes, avatarRes, coverRes, genresRes] = await Promise.all([
          userService.getMyMedia(false).catch(() => ({ media: [], total: 0 })),
          userService.getMyAvatar().catch(() => null),
          userService.getMyCover().catch(() => null),
          userService.getGenres().catch(() => []),
        ])
        // Filter to only show portfolio media (exclude avatar and cover)
        const allMedia = mediaRes.media || []
        setGallery(allMedia.filter((m) => m.media_type === 'portfolio'))
        setAvatarUrl(avatarRes?.file_url || meRes?.avatar_url || null)
        setCoverUrl(coverRes?.file_url || meRes?.cover_url || null)
        // Ensure genresRes is an array before mapping
        const genresArray = Array.isArray(genresRes) ? genresRes : []
        setAvailableGenres(genresArray.map((g) => ({ label: g.name, value: g.name })))
        setCacheBust(Date.now())
      } catch (error) {
        console.error(error)
        toast.error(t('profile.loadError'))
      } finally {
        setLoading(false)
      }
    }
    loadInitial()
  }, [setGallery, t])

  const onBasicChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFormBasic((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  const onContactChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormContact((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  const onSocialChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormSocial((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  // Helper functions to check for changes
  const hasBasicChanges = useMemo(() => {
    return (
      formBasic.display_name.trim() !== (initialFormBasic.display_name ?? '').trim() ||
      formBasic.brief_bio.trim() !== (initialFormBasic.brief_bio ?? '').trim() ||
      formBasic.detail_bio.trim() !== (initialFormBasic.detail_bio ?? '').trim() ||
      formBasic.city.trim() !== (initialFormBasic.city ?? '').trim() ||
      formBasic.country.trim() !== (initialFormBasic.country ?? '').trim() ||
      JSON.stringify([...formBasic.genres].sort()) !==
        JSON.stringify([...initialFormBasic.genres].sort())
    )
  }, [formBasic, initialFormBasic])

  const hasContactChanges = useMemo(() => {
    return (
      formContact.email.trim() !== (initialFormContact.email ?? '').trim() ||
      formContact.phone_number.trim() !== (initialFormContact.phone_number ?? '').trim()
    )
  }, [formContact, initialFormContact])

  const hasSocialChanges = useMemo(() => {
    return (
      formSocial.youtube_url.trim() !== (initialFormSocial.youtube_url ?? '').trim() ||
      formSocial.instagram_url.trim() !== (initialFormSocial.instagram_url ?? '').trim() ||
      formSocial.facebook_url.trim() !== (initialFormSocial.facebook_url ?? '').trim()
    )
  }, [formSocial, initialFormSocial])

  const handleSaveBasic = async (event?: React.FormEvent) => {
    event?.preventDefault()
    if (!hasBasicChanges) return

    try {
      setSavingBasic(true)

      // Save basic info (excluding genres)
      const payload = {
        display_name: formBasic.display_name.trim() || undefined,
        brief_bio: formBasic.brief_bio.trim() || undefined,
        detail_bio: formBasic.detail_bio.trim() || undefined,
        city: formBasic.city.trim() || undefined,
        country: formBasic.country.trim() || undefined,
      }
      const updated = await userService.updateBasic(payload)

      // Save genres if changed
      if (
        JSON.stringify([...formBasic.genres].sort()) !==
        JSON.stringify([...initialFormBasic.genres].sort())
      ) {
        if (me?.id) {
          await userService.updateGenres(me.username, { genre_names: formBasic.genres })
          // Refresh user data to get updated genres
          const refreshed = await userService.getMe()
          setMe(refreshed)
          const normalizedGenres = (refreshed.genres ?? [])
            .map((genre) => genre.name)
            .filter(Boolean)
          setFormBasic((prev) => ({ ...prev, genres: normalizedGenres }))
          setInitialFormBasic((prev) => ({ ...prev, genres: normalizedGenres }))
        }
      }

      toast.success('Basic information saved')
      setMe((prev) => (prev ? { ...prev, ...updated } : prev))

      // Sync with global auth store
      await fetchUser()

      // Update initial values after save
      setInitialFormBasic({
        display_name: updated.display_name ?? '',
        brief_bio: updated.brief_bio ?? '',
        detail_bio: updated.detail_bio ?? '',
        city: updated.city ?? '',
        country: updated.country ?? '',
        genres: formBasic.genres, // Use current genres after update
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
        newAvatarUrl = await userService.uploadAvatar(avatarFile)
        changed = true
      }
      if (coverFile) {
        newCoverUrl = await userService.uploadCover(coverFile)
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
        await fetchUser()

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
      const updated = await userService.updateContact({
        email: formContact.email?.trim() || undefined,
        phone_number: formContact.phone_number?.trim() || undefined,
      })
      toast.success('Contact information saved')
      const newContact = {
        email: updated.email ?? formContact.email,
        phone_number: updated.phone_number ?? formContact.phone_number,
      }
      setFormContact(newContact)
      setInitialFormContact(newContact)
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
      const updated = await userService.updateSocial({
        youtube_url: formSocial.youtube_url?.trim() || undefined,
        instagram_url: formSocial.instagram_url?.trim() || undefined,
        facebook_url: formSocial.facebook_url?.trim() || undefined,
      })
      toast.success('Social media links saved')
      const newSocial = {
        youtube_url: updated.youtube_url ?? formSocial.youtube_url,
        instagram_url: updated.instagram_url ?? formSocial.instagram_url,
        facebook_url: updated.facebook_url ?? formSocial.facebook_url,
      }
      setFormSocial(newSocial)
      setInitialFormSocial(newSocial)
      window.dispatchEvent(new CustomEvent('profile:updated', { detail: { what: 'social' } }))
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Failed to update social media')
      toast.error(message)
    } finally {
      setSavingSocial(false)
    }
  }

  const handleSaveExperience = async () => {
    if (!me?.id) {
      toast.error('You need to log in')
      return
    }
    if (!expForm.description.trim() && !expForm.title.trim()) {
      toast.error('Enter at least a description or specialty')
      return
    }
    try {
      setSavingExp(true)

      const payload = {
        title: expForm.title.trim() || undefined,
        description: expForm.description.trim() || undefined,
        portfolio_url: expForm.portfolio_url.trim() || undefined,
        start_date: formatProfileDateForApi(expForm.start_date),
        end_date: formatProfileDateForApi(expForm.end_date),
        genre_names: expForm.genres,
      }
      if (expForm.id) {
        // Update basic experience info
        const updated = await userService.updateExperience(expForm.id, payload)

        // Update genres
        await userService.updateExperienceGenres(expForm.id, expForm.genres)

        // We need to refetch or manually update the local state with new genres
        // Since updateExperience doesn't return genres typically, better to just update local state specifically or refetch
        // Let's manually construct the update for UI responsiveness
        const updatedExperienceWithGenres = {
          ...updated,
          genres: expForm.genres.map((gName) => ({ id: gName, name: gName })), // Mocking ID as name for display update
        }

        setExperiences((prev) =>
          prev.map((e) => (e.id === updated.id ? updatedExperienceWithGenres : e)),
        )
        toast.success('Experience updated')
      } else {
        // Create new experience
        const created = await userService.createExperience(payload)

        // If we created with genres, we need to map them for local display as the backend might return just IDs or assume success
        if (created && expForm.genres.length > 0) {
          created.genres = expForm.genres.map((g) => ({ id: g, name: g }))
        }

        setExperiences((prev) => [created, ...prev])
        toast.success('Experience added')
      }
      setExpForm({
        id: undefined,
        title: '',
        description: '',
        portfolio_url: '',
        start_date: '',
        end_date: '',
        genres: [],
      })
      window.dispatchEvent(new CustomEvent('profile:updated', { detail: { what: 'experience' } }))
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Failed to save experience')
      toast.error(message)
    } finally {
      setSavingExp(false)
    }
  }

  const handleEditExperience = (exp: Experience) => {
    setExpForm({
      id: exp.id,
      title: exp.title || '',
      description: exp.description || '',
      portfolio_url: exp.portfolio_url || '',
      start_date: formatProfileDateForInput(exp.start_date),
      end_date: formatProfileDateForInput(exp.end_date),
      genres: exp.genres?.map((g) => g.name) || [],
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancelEditExperience = () => {
    setExpForm({
      id: undefined,
      title: '',
      description: '',
      portfolio_url: '',
      start_date: '',
      end_date: '',
      genres: [],
    })
  }

  const handleDeleteExperience = async (id: string) => {
    setExpToDelete(id)
    setDeleteExpDialogOpen(true)
  }

  const confirmDeleteExperience = async () => {
    if (!expToDelete) return
    const id = expToDelete
    setDeleteExpDialogOpen(false)
    setExpToDelete(null)
    try {
      setDeletingExpId(id)
      await userService.deleteExperience(id)
      setExperiences((prev) => prev.filter((e) => e.id !== id))
      toast.success('Experience deleted')
      if (expForm.id === id)
        setExpForm({
          id: undefined,
          title: '',
          description: '',
          portfolio_url: '',
          start_date: '',
          end_date: '',
          genres: [],
        })
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Failed to delete experience')
      toast.error(message)
    } finally {
      setDeletingExpId(null)
    }
  }

  const handleVideoDeleted = async (videoId: string) => {
    try {
      await videoService.deleteVideo(videoId)
      setVideos((prev) => prev.filter((v) => v.id !== videoId))
      toast.success('Video deleted')
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Failed to delete video')
      toast.error(message)
    }
  }

  const refreshVideos = useCallback(async () => {
    if (!me?.username) return
    const res = await videoService.getUserVideos(me.username)
    setVideos(res.items)
  }, [me?.username])

  useEffect(() => {
    if (!openAddVideo && !openEditVideo) {
      refreshVideos()
    }
  }, [openAddVideo, openEditVideo, refreshVideos])

  const genresToRender = useMemo(() => {
    // Use actual genres from the user profile, following ArtistProfileView pattern
    if (me?.genres && me.genres.length > 0) {
      return me.genres.map((g) => g.name)
    }
    return formBasic.genres
  }, [me?.genres, formBasic.genres])

  if (loading) {
    return (
      <ProfileEditorShell
        eyebrow={t('profile.settings')}
        title={tProfile('editor.manageArtistTitle')}
        description={tProfile('editor.manageArtistSubtitle')}
      >
        <ProfileEditorLoadingState tabs={getArtistProfileTabs(t)} />
      </ProfileEditorShell>
    )
  }

  return (
    <ProfileEditorShell
      eyebrow={t('profile.settings')}
      title={tProfile('editor.manageArtistTitle')}
      description={tProfile('editor.manageArtistSubtitle')}
    >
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
            onGenresChange={(genres) => setFormBasic((current) => ({ ...current, genres }))}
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
              locale={tCommon('locale')}
              onAdd={() => setOpenAddVideo(true)}
              onDelete={handleVideoDeleted}
              onEdit={(video) => {
                setEditVideoData({ id: video.id, title: video.title })
                setOpenEditVideo(true)
              }}
              videos={videos}
            />
          </TabsContent>

          <ArtistExperienceTab
            availableGenres={availableGenres}
            deletingId={deletingExpId}
            experiences={experiences}
            form={expForm}
            locale={tCommon('locale')}
            onCancelEdit={handleCancelEditExperience}
            onDelete={handleDeleteExperience}
            onEdit={handleEditExperience}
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

        <VideoModal open={openAddVideo} setOpen={setOpenAddVideo} onUploaded={refreshVideos} />
        <VideoModal
          open={openEditVideo}
          setOpen={setOpenEditVideo}
          onUploaded={refreshVideos}
          init={editVideoData || undefined}
        />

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

        <AlertDialog open={deleteExpDialogOpen} onOpenChange={setDeleteExpDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{tProfile('editor.deleteExpTitle')}</AlertDialogTitle>
              <AlertDialogDescription>{tProfile('editor.deleteExpDesc')}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{tCommon('cancel')}</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDeleteExperience}>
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
    </ProfileEditorShell>
  )
}

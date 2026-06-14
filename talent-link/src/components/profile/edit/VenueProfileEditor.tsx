'use client'

import { useEffect, useState, useMemo } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent } from '@/components/ui/tabs'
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
import { Camera, Save, UploadCloud, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useTranslations } from 'next-intl'

import { venueService } from '@/services/venueService'
import { userService } from '@/services/userService'
import { UserRole } from '@/types/user'
import { MultiSelect } from '@/components/ui/multi-select'
import { resolveMediaUrl } from '@/lib/utils'
import ImageCropper from '@/components/common/ImageCropper'
import { useAuth } from '@/hooks/useAuth'
import { ProfileEditorSectionCard as SectionCard } from './ProfileEditorSectionCard'
import { getVenueProfileTabs } from './profileEditorConfig'
import { getProfileEditorErrorMessage as getErrorMessage } from './profileEditorHelpers'
import { useProfileImageEditor } from './useProfileImageEditor'
import { useProfileGallery } from './useProfileGallery'
import { ProfileEditorLoadingState } from './ProfileEditorLoadingState'
import { ProfileEditorShell } from './ProfileEditorShell'
import { ProfileEditorTabsList } from './ProfileEditorTabsList'

export type BusinessType = string

export default function VenueProfileEditor() {
  const t = useTranslations('Settings')
  const tOptions = useTranslations('options')
  const tCommon = useTranslations('Common')
  const tProfile = useTranslations('Profile')
  const router = useRouter()
  const { fetchUser } = useAuth()
  const [loading, setLoading] = useState(true)

  const businessTypes = Object.keys(tOptions.raw('businessTypes')).map((key) => ({
    label: tOptions(`businessTypes.${key}`),
    value: key,
  }))

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  const [cacheBust, setCacheBust] = useState<number>(Date.now())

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
    deleteMedia: userService.deleteMedia,
    uploadMedia: userService.uploadMedia,
    onUploadSuccess: (count) => {
      toast.success(`Uploaded ${count} image${count > 1 ? 's' : ''}`)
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
  const [savingContact, setSavingContact] = useState(false)
  const [savingAdditional, setSavingAdditional] = useState(false)
  const [savingImages, setSavingImages] = useState(false)

  // Initial values for change detection
  const [initialFormBasic, setInitialFormBasic] = useState({
    display_name: '',
    brief_bio: '',
    business_type: [] as string[],
    capacity: '',
  })

  const [initialFormContact, setInitialFormContact] = useState({
    city: '',
    country: '',
    detailed_address: '',
    email: '',
    phone_number: '',
    website_url: '',
  })

  const [initialFormAdditional, setInitialFormAdditional] = useState({
    convenient_facilities: '',
    open_hour: '',
    rent_price: '',
  })

  const [formBasic, setFormBasic] = useState({
    display_name: '',
    brief_bio: '',
    business_type: [] as string[],
    capacity: '',
  })

  const [formContact, setFormContact] = useState({
    city: '',
    country: '',
    detailed_address: '',
    email: '',
    phone_number: '',
    website_url: '',
  })

  const [formAdditional, setFormAdditional] = useState({
    convenient_facilities: '',
    open_hour: '',
    rent_price: '',
  })

  const venueName = formBasic.display_name || 'Venue'

  useEffect(() => {
    ;(async () => {
      const me = await userService.getMe()
      if (me.role !== UserRole.VENUE) {
        router.replace('/not-authorized')
      }
    })()
  }, [router])

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const user = await userService.getMe()

        const basicData = {
          display_name: user.display_name || '',
          brief_bio: user.brief_bio || '',
          business_type: user.business_types || [],
          capacity: user.capacity || '',
        }

        const contactData = {
          city: user.city || '',
          country: user.country || '',
          detailed_address: user.detailed_address || '',
          email: user.email || '',
          phone_number: user.phone_number || '',
          website_url: user.website_url || '',
        }

        const additionalData = {
          convenient_facilities: (user.convenient_facilities || []).join(', '),
          open_hour: user.open_hour || '',
          rent_price: user.rent_price || '',
        }

        setInitialFormBasic(basicData)
        setInitialFormContact(contactData)
        setInitialFormAdditional(additionalData)

        setFormBasic(basicData)
        setFormContact(contactData)
        setFormAdditional(additionalData)

        const [mediaRes, avatarRes, coverRes] = await Promise.all([
          userService.getMyMedia(false).catch(() => ({ media: [], total: 0 })),
          userService.getMyAvatar().catch(() => null),
          userService.getMyCover().catch(() => null),
        ])

        // Filter to only show portfolio media (exclude avatar and cover)
        const allMedia = mediaRes.media || []
        setGallery(allMedia.filter((m) => m.media_type === 'portfolio'))
        setAvatarUrl(avatarRes?.file_url || user?.avatar_url || null)
        setCoverUrl(coverRes?.file_url || user?.cover_url || null)
        setCacheBust(Date.now())
      } catch (error) {
        console.error(error)
        toast.error('Unable to load profile data')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [setGallery])

  const onBasicChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFormBasic((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  const onContactChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormContact((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  const onAdditionalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setFormAdditional((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  // Helper functions to check for changes
  const hasBasicChanges = useMemo(() => {
    return (
      formBasic.display_name.trim() !== initialFormBasic.display_name.trim() ||
      formBasic.brief_bio.trim() !== initialFormBasic.brief_bio.trim() ||
      JSON.stringify([...formBasic.business_type].sort()) !==
        JSON.stringify([...initialFormBasic.business_type].sort()) ||
      formBasic.capacity.trim() !== initialFormBasic.capacity.trim()
    )
  }, [formBasic, initialFormBasic])

  const hasContactChanges = useMemo(() => {
    return (
      formContact.city.trim() !== initialFormContact.city.trim() ||
      formContact.country.trim() !== initialFormContact.country.trim() ||
      formContact.detailed_address.trim() !== initialFormContact.detailed_address.trim() ||
      formContact.email.trim() !== initialFormContact.email.trim() ||
      formContact.phone_number.trim() !== initialFormContact.phone_number.trim() ||
      formContact.website_url.trim() !== initialFormContact.website_url.trim()
    )
  }, [formContact, initialFormContact])

  const hasAdditionalChanges = useMemo(() => {
    return (
      formAdditional.convenient_facilities.trim() !==
        initialFormAdditional.convenient_facilities.trim() ||
      formAdditional.open_hour.trim() !== initialFormAdditional.open_hour.trim() ||
      formAdditional.rent_price.trim() !== initialFormAdditional.rent_price.trim()
    )
  }, [formAdditional, initialFormAdditional])

  const handleSaveBasic = async () => {
    if (!hasBasicChanges) return

    try {
      setSavingBasic(true)
      await venueService.updateBasic({
        display_name: formBasic.display_name,
        brief_bio: formBasic.brief_bio,
        business_type: formBasic.business_type,
        capacity: formBasic.capacity,
      })
      toast.success('Basic information saved')
      setInitialFormBasic(formBasic)

      // Sync with global auth store
      await fetchUser()
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Save failed')
      toast.error(message)
    } finally {
      setSavingBasic(false)
    }
  }

  const handleSaveContact = async () => {
    if (!hasContactChanges) return

    try {
      setSavingContact(true)
      await venueService.updateContact(formContact)
      toast.success('Contact information saved')
      setInitialFormContact(formContact)
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Save failed')
      toast.error(message)
    } finally {
      setSavingContact(false)
    }
  }

  const handleSaveAdditional = async () => {
    if (!hasAdditionalChanges) return

    try {
      setSavingAdditional(true)
      await venueService.updateAdditional({
        convenient_facilities: formAdditional.convenient_facilities.split(',').map((s) => s.trim()),
        open_hour: formAdditional.open_hour,
        rent_price: formAdditional.rent_price,
      })
      toast.success('Venue details saved')
      setInitialFormAdditional(formAdditional)
    } catch (error: unknown) {
      const message = getErrorMessage(error, 'Save failed')
      toast.error(message)
    } finally {
      setSavingAdditional(false)
    }
  }

  const handleSaveImages = async () => {
    try {
      setSavingImages(true)
      let changed = false
      let newAvatarUrl = avatarUrl
      let newCoverUrl = coverUrl

      if (avatarFile) {
        const res = await venueService.uploadAvatar(avatarFile)
        newAvatarUrl = res.file_url
        changed = true
      }
      if (coverFile) {
        const res = await venueService.uploadCover(coverFile)
        newCoverUrl = res.file_url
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

  if (loading) {
    return (
      <ProfileEditorShell
        eyebrow={t('profile.settings')}
        title={tProfile('editor.manageTitle')}
        description={tProfile('editor.manageSubtitle')}
      >
        <ProfileEditorLoadingState tabs={getVenueProfileTabs(t)} />
      </ProfileEditorShell>
    )
  }

  return (
    <ProfileEditorShell
      eyebrow={t('profile.settings')}
      title={tProfile('editor.manageTitle')}
      description={tProfile('editor.manageSubtitle')}
    >
      <div className="space-y-8">
        <Tabs defaultValue="overview" className="space-y-8">
          <ProfileEditorTabsList tabs={getVenueProfileTabs(t)} />

          <TabsContent value="overview" className="space-y-8">
            <Card>
              <div className="overflow-hidden rounded-xl">
                <div className="relative h-52 w-full">
                  <Image
                    unoptimized
                    src={
                      coverPreviewUrl
                        ? coverPreviewUrl
                        : coverUrl
                          ? `${coverUrl}?v=${cacheBust}`
                          : '/images/profile/background-default.jpg'
                    }
                    alt="Cover"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-background/80 via-background/30 to-transparent" />
                  <div className="absolute inset-x-4 top-4 flex justify-end">
                    <div className="flex flex-wrap gap-3">
                      <label className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-sm font-medium shadow">
                        <UploadCloud className="h-4 w-4" />
                        <span>{tProfile('editor.changeCover')}</span>
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                          className="hidden"
                          onChange={handleCoverFileChange}
                        />
                      </label>
                      {(avatarFile || coverFile) && (
                        <Button size="sm" onClick={handleSaveImages} disabled={savingImages}>
                          {savingImages ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              {tProfile('editor.saving')}
                            </>
                          ) : (
                            <>
                              <Save className="mr-2 h-4 w-4" />
                              {tProfile('editor.savePhotos')}
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                <CardContent className="flex flex-col gap-6 px-6 py-6 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <Image
                        unoptimized
                        src={
                          avatarPreviewUrl
                            ? avatarPreviewUrl
                            : avatarUrl
                              ? `${avatarUrl}?v=${cacheBust}`
                              : '/images/profile/avatar-default.svg'
                        }
                        alt={venueName}
                        width={128}
                        height={128}
                        className="h-32 w-32 rounded-2xl border-4 border-background object-cover shadow-lg"
                      />
                      <label className="absolute bottom-2 right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                        <Camera className="h-4 w-4" />
                        <input
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                          className="hidden"
                          onChange={handleAvatarFileChange}
                        />
                      </label>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          {t('profile.venueProfile')}
                        </p>
                        <h2 className="text-2xl font-semibold">{venueName}</h2>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {formContact.city || formContact.country
                          ? `${formContact.city}, ${formContact.country}`
                          : t('profile.locationNotUpdated')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </div>
            </Card>

            <SectionCard
              title={tProfile('venue.basicInformation')}
              description={tProfile('venue.basicInformationDesc')}
              action={
                <Button onClick={handleSaveBasic} disabled={savingBasic || !hasBasicChanges}>
                  {savingBasic ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
              }
            >
              <div className="space-y-4">
                <div>
                  <Label htmlFor="display_name">{tProfile('venue.venueName')} *</Label>
                  <Input
                    id="display_name"
                    name="display_name"
                    value={formBasic.display_name}
                    onChange={onBasicChange}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="brief_bio">{tProfile('venue.briefIntroduction')}</Label>
                  <textarea
                    id="brief_bio"
                    name="brief_bio"
                    rows={3}
                    value={formBasic.brief_bio}
                    onChange={onBasicChange}
                    placeholder={tProfile('venue.noDescription')}
                    className="w-full rounded-md border bg-background p-3"
                  />
                </div>
                <div>
                  <Label htmlFor="business_type">{tProfile('venue.venueType')}</Label>
                  <MultiSelect
                    options={businessTypes}
                    selected={formBasic.business_type}
                    onChange={(selected) =>
                      setFormBasic((prev) => ({
                        ...prev,
                        business_type: selected,
                      }))
                    }
                    placeholder={tProfile('venue.venueTypePlaceholder')}
                  />
                </div>
                <div>
                  <Label htmlFor="capacity">{tProfile('venue.capacityLabel') || 'Capacity'}</Label>
                  <Input
                    id="capacity"
                    name="capacity"
                    value={formBasic.capacity}
                    onChange={onBasicChange}
                    placeholder={tProfile('venue.capacityPlaceholder')}
                  />
                </div>
              </div>
            </SectionCard>
          </TabsContent>

          <TabsContent value="photos" className="space-y-8">
            <SectionCard
              title={tProfile('editor.profilePhotos')}
              description={tProfile('editor.profilePhotosDesc')}
              action={
                <Button
                  onClick={handleSaveImages}
                  disabled={savingImages || (!avatarFile && !coverFile)}
                >
                  {savingImages ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Photos
                    </>
                  )}
                </Button>
              }
            >
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-3">
                  <Label>{tProfile('editor.profilePicture')}</Label>
                  <div className="flex items-center gap-4 rounded-lg border p-4">
                    <div className="h-20 w-20 overflow-hidden rounded-full border bg-muted">
                      {avatarPreviewUrl || avatarUrl ? (
                        <Image
                          unoptimized
                          src={avatarPreviewUrl || `${avatarUrl}?v=${cacheBust}`}
                          alt="Avatar preview"
                          width={80}
                          height={80}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Camera className="mx-auto my-5 h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <label className="flex flex-1 cursor-pointer flex-col gap-1 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                      {tProfile('editor.avatarFileDesc')}
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                        className="hidden"
                        onChange={handleAvatarFileChange}
                      />
                    </label>
                  </div>
                </div>
                <div className="space-y-3">
                  <Label>{tProfile('editor.coverPhoto')}</Label>
                  <div className="flex items-center gap-4 rounded-lg border p-4">
                    <div className="h-20 w-32 overflow-hidden rounded-lg border bg-muted">
                      {coverPreviewUrl || coverUrl ? (
                        <Image
                          unoptimized
                          src={coverPreviewUrl || `${coverUrl}?v=${cacheBust}`}
                          alt="Cover preview"
                          width={160}
                          height={100}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Camera className="mx-auto my-5 h-8 w-8 text-muted-foreground" />
                      )}
                    </div>
                    <label className="flex flex-1 cursor-pointer flex-col gap-1 rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                      {tProfile('editor.coverFileDesc')}
                      <input
                        type="file"
                        accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                        className="hidden"
                        onChange={handleCoverFileChange}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title={tProfile('editor.photoGallery')}
              description={tProfile('editor.photoGalleryDesc')}
              action={
                <>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    multiple
                    className="hidden"
                    onChange={handleAddGallery}
                    disabled={uploadingGallery}
                    id="gallery-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    disabled={uploadingGallery}
                    onClick={() => document.getElementById('gallery-upload')?.click()}
                  >
                    {uploadingGallery ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {tProfile('editor.uploading')}
                      </>
                    ) : (
                      <>
                        <UploadCloud className="mr-2 h-4 w-4" />
                        {tProfile('editor.addPhotos')}
                      </>
                    )}
                  </Button>
                </>
              }
            >
              {gallery.length === 0 ? (
                <p className="text-muted-foreground">No portfolio photos yet.</p>
              ) : (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  {gallery
                    .filter((m) => m?.file_url)
                    .map((m) => (
                      <div key={m.id} className="group relative overflow-hidden rounded-xl border">
                        <Image
                          unoptimized
                          src={`${resolveMediaUrl(m.file_url)}?v=${m.updated_at ?? ''}`}
                          alt={m.file_name || 'Gallery'}
                          width={300}
                          height={300}
                          className="h-44 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => requestDeleteMedia(m.id)}
                          disabled={deletingId === m.id}
                          className="absolute right-2 top-2 hidden rounded-full bg-background/80 p-2 text-destructive shadow transition group-hover:flex"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </SectionCard>
          </TabsContent>

          <TabsContent value="contact" className="space-y-8">
            <SectionCard
              title={t('profile.tabs.contact')}
              description={tProfile('venue.contactVenue')}
              action={
                <Button onClick={handleSaveContact} disabled={savingContact || !hasContactChanges}>
                  {savingContact ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {tProfile('editor.saving')}
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      {tProfile('editor.saveChanges')}
                    </>
                  )}
                </Button>
              }
            >
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="city">{tProfile('venue.city')} *</Label>
                    <Input
                      id="city"
                      name="city"
                      value={formContact.city}
                      onChange={onContactChange}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="country">{tProfile('venue.country')} *</Label>
                    <Input
                      id="country"
                      name="country"
                      value={formContact.country}
                      onChange={onContactChange}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="detailed_address">{tProfile('venue.detailedAddress')}</Label>
                  <Input
                    id="detailed_address"
                    name="detailed_address"
                    value={formContact.detailed_address}
                    onChange={onContactChange}
                    placeholder={tProfile('venue.detailedAddressPlaceholder')}
                  />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="email">{tProfile('venue.email')} *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formContact.email}
                      onChange={onContactChange}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone_number">{tProfile('venue.phoneNumber')} *</Label>
                    <Input
                      id="phone_number"
                      name="phone_number"
                      value={formContact.phone_number}
                      onChange={onContactChange}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="website_url">{tProfile('venue.website')}</Label>
                  <Input
                    id="website_url"
                    name="website_url"
                    value={formContact.website_url}
                    onChange={onContactChange}
                    placeholder={tProfile('venue.websitePlaceholder')}
                  />
                </div>
              </div>
            </SectionCard>
          </TabsContent>

          <TabsContent value="details" className="space-y-8">
            <SectionCard
              title={tProfile('venue.venueDetails')}
              description={tProfile('venue.venueDetailsDesc')}
              action={
                <Button
                  onClick={handleSaveAdditional}
                  disabled={savingAdditional || !hasAdditionalChanges}
                >
                  {savingAdditional ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </Button>
              }
            >
              <div className="space-y-4">
                <div>
                  <Label htmlFor="convenient_facilities">{tProfile('venue.amenities')}</Label>
                  <Input
                    id="convenient_facilities"
                    name="convenient_facilities"
                    value={formAdditional.convenient_facilities}
                    onChange={onAdditionalChange}
                    placeholder={tProfile('venue.amenitiesPlaceholder')}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {tProfile('venue.amenitiesSeparatorDesc')}
                  </p>
                </div>
                <div>
                  <Label htmlFor="open_hour">{tProfile('venue.openingHours')}</Label>
                  <textarea
                    id="open_hour"
                    name="open_hour"
                    rows={3}
                    value={formAdditional.open_hour}
                    onChange={onAdditionalChange}
                    placeholder={tProfile('venue.openingHoursPlaceholder')}
                    className="w-full rounded-md border bg-background p-3"
                  />
                </div>
                <div>
                  <Label htmlFor="rent_price">{tProfile('venue.rentalPrice')}</Label>
                  <textarea
                    id="rent_price"
                    name="rent_price"
                    rows={3}
                    value={formAdditional.rent_price}
                    onChange={onAdditionalChange}
                    placeholder={tProfile('venue.rentalPricePlaceholder')}
                    className="w-full rounded-md border bg-background p-3"
                  />
                </div>
              </div>
            </SectionCard>
          </TabsContent>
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
    </ProfileEditorShell>
  )
}

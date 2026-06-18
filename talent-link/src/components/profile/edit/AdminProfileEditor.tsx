'use client'

import { useTranslations } from 'next-intl'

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

import type { AdminUser } from '@/types/admin'
import ImageCropper from '@/components/common/ImageCropper'
import { getArtistProfileTabs } from './profileEditorConfig'
import { ArtistProfileContactTab } from './ArtistProfileContactTab'
import { ArtistExperienceTab } from './ArtistExperienceTab'
import { ArtistProfileOverviewTab } from './ArtistProfileOverviewTab'
import { ArtistVideoPortfolioSection } from './ArtistVideoPortfolioSection'
import { ProfileEditorLoadingState } from './ProfileEditorLoadingState'
import { ProfileEditorPhotosTab } from './ProfileEditorPhotosTab'
import { ProfileEditorTabsList } from './ProfileEditorTabsList'
import { useAdminProfileEditor } from './useAdminProfileEditor'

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

  const editor = useAdminProfileEditor({
    onUpdate,
    targetUser,
    tLoadError: t('profile.loadError'),
  })
  const {
    avatarPreviewUrl,
    coverPreviewUrl,
    cropType,
    cropperOpen,
    croppingImage,
    handleAvatarFileChange,
    handleCoverFileChange,
    handleCropComplete,
    handleCropperOpenChange,
  } = editor.imageEditor
  const {
    confirmDeleteMedia,
    deleteDialogOpen,
    deletingId,
    gallery,
    handleAddGallery,
    handleDeleteDialogOpenChange,
    requestDeleteMedia,
    uploadingGallery,
  } = editor.galleryEditor

  if (editor.loading) {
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
            avatarUrl={editor.media.avatarUrl}
            availableGenres={editor.availableGenres}
            cacheBust={editor.cacheBust}
            coverPreviewUrl={coverPreviewUrl}
            coverUrl={editor.media.coverUrl}
            form={editor.formBasic}
            genres={editor.genresToRender}
            hasBasicChanges={editor.hasBasicChanges}
            hasPendingImages={editor.media.hasPendingImages}
            name={editor.heroName}
            onAvatarFileChange={handleAvatarFileChange}
            onBasicChange={editor.onBasicChange}
            onCoverFileChange={handleCoverFileChange}
            onGenresChange={editor.setGenres}
            onSaveBasic={editor.handleSaveBasic}
            onSaveImages={editor.handleSaveImages}
            savingBasic={editor.saving.basic}
            savingImages={editor.saving.images}
          />

          <TabsContent value="media" className="space-y-8">
            <ProfileEditorPhotosTab
              avatarPreviewUrl={avatarPreviewUrl}
              avatarUrl={editor.media.avatarUrl}
              cacheBust={editor.cacheBust}
              coverPreviewUrl={coverPreviewUrl}
              coverUrl={editor.media.coverUrl}
              deletingId={deletingId}
              emptyGalleryText={tProfile('editor.noPhotos')}
              gallery={gallery}
              galleryDescription={tProfile('editor.photoGalleryArtistDesc')}
              hasPendingImages={editor.media.hasPendingImages}
              onAddGallery={handleAddGallery}
              onAvatarFileChange={handleAvatarFileChange}
              onCoverFileChange={handleCoverFileChange}
              onDeleteMedia={requestDeleteMedia}
              onSaveImages={editor.handleSaveImages}
              savingImages={editor.saving.images}
              uploadingGallery={uploadingGallery}
            />

            <ArtistVideoPortfolioSection
              canAdd={false}
              canDelete={false}
              canEdit={false}
              locale={tCommon('locale')}
              videos={editor.videos}
            />
          </TabsContent>

          <ArtistExperienceTab
            availableGenres={editor.availableGenres}
            canDelete={false}
            canEdit={false}
            deletingId={null}
            experiences={editor.experiences}
            form={editor.expForm}
            locale={tCommon('locale')}
            onCancelEdit={() => undefined}
            onDelete={() => undefined}
            onEdit={() => undefined}
            onFormChange={(changes) => editor.setExpForm((current) => ({ ...current, ...changes }))}
            onSave={editor.handleSaveExperience}
            saving={editor.saving.experience}
          />

          <ArtistProfileContactTab
            contact={editor.formContact}
            hasContactChanges={editor.hasContactChanges}
            hasSocialChanges={editor.hasSocialChanges}
            onContactChange={editor.onContactChange}
            onSaveContact={editor.handleSaveContact}
            onSaveSocial={editor.handleSaveSocial}
            onSocialChange={editor.onSocialChange}
            savingContact={editor.saving.contact}
            savingSocial={editor.saving.social}
            social={editor.formSocial}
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

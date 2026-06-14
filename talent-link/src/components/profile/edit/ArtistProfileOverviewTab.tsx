'use client'

import { useId, type ChangeEventHandler } from 'react'
import { Loader2, Save } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { MultiSelect, type Option } from '@/components/ui/multi-select'
import { TabsContent } from '@/components/ui/tabs'

import { formatProfileLocation } from './profileEditorHelpers'
import { ProfileEditorIdentityCard } from './ProfileEditorIdentityCard'
import { ProfileEditorSectionCard } from './ProfileEditorSectionCard'

export interface ArtistBasicProfileForm {
  brief_bio: string
  city: string
  country: string
  detail_bio: string
  display_name: string
  genres: string[]
}

interface ArtistProfileOverviewTabProps {
  avatarPreviewUrl: string | null
  avatarUrl: string | null
  availableGenres: Option[]
  cacheBust: number
  coverPreviewUrl: string | null
  coverUrl: string | null
  form: ArtistBasicProfileForm
  genres: string[]
  hasBasicChanges: boolean
  hasPendingImages: boolean
  name: string
  onAvatarFileChange: ChangeEventHandler<HTMLInputElement>
  onBasicChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>
  onCoverFileChange: ChangeEventHandler<HTMLInputElement>
  onGenresChange: (genres: string[]) => void
  onSaveBasic: () => void | Promise<void>
  onSaveImages: () => void | Promise<void>
  savingBasic: boolean
  savingImages: boolean
}

export function ArtistProfileOverviewTab({
  avatarPreviewUrl,
  avatarUrl,
  availableGenres,
  cacheBust,
  coverPreviewUrl,
  coverUrl,
  form,
  genres,
  hasBasicChanges,
  hasPendingImages,
  name,
  onAvatarFileChange,
  onBasicChange,
  onCoverFileChange,
  onGenresChange,
  onSaveBasic,
  onSaveImages,
  savingBasic,
  savingImages,
}: ArtistProfileOverviewTabProps) {
  const t = useTranslations('Settings')
  const tProfile = useTranslations('Profile')
  const formId = useId()

  return (
    <TabsContent value="overview" className="space-y-8">
      <ProfileEditorIdentityCard
        avatarPreviewUrl={avatarPreviewUrl}
        avatarUrl={avatarUrl}
        cacheBust={cacheBust}
        coverPreviewUrl={coverPreviewUrl}
        coverUrl={coverUrl}
        hasPendingImages={hasPendingImages}
        location={formatProfileLocation(form.city, form.country)}
        locationFallback={t('profile.locationNotUpdated')}
        name={name}
        onAvatarFileChange={onAvatarFileChange}
        onCoverFileChange={onCoverFileChange}
        onSaveImages={onSaveImages}
        profileLabel={t('profile.artistProfile')}
        savingImages={savingImages}
        tags={genres}
      />

      <ProfileEditorSectionCard
        title={tProfile('artist.mainInformation')}
        description={tProfile('artist.mainInformationDesc')}
        action={
          <Button type="submit" form={formId} disabled={savingBasic || !hasBasicChanges}>
            {savingBasic ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {savingBasic ? tProfile('editor.saving') : tProfile('editor.saveChanges')}
          </Button>
        }
      >
        <form
          id={formId}
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            void onSaveBasic()
          }}
        >
          <div>
            <Label htmlFor={`${formId}-display-name`}>{tProfile('editor.stageName')} *</Label>
            <Input
              id={`${formId}-display-name`}
              name="display_name"
              value={form.display_name}
              onChange={onBasicChange}
              required
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor={`${formId}-city`}>{t('city')} *</Label>
              <Input
                id={`${formId}-city`}
                name="city"
                autoComplete="address-level2"
                value={form.city}
                onChange={onBasicChange}
                required
              />
            </div>
            <div>
              <Label htmlFor={`${formId}-country`}>{t('country')} *</Label>
              <Input
                id={`${formId}-country`}
                name="country"
                autoComplete="country-name"
                value={form.country}
                onChange={onBasicChange}
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor={`${formId}-brief-bio`}>{tProfile('editor.briefIntroduction')} *</Label>
            <textarea
              id={`${formId}-brief-bio`}
              name="brief_bio"
              rows={3}
              value={form.brief_bio}
              onChange={onBasicChange}
              placeholder={tProfile('artist.briefIntroductionPlaceholder')}
              className="w-full rounded-md border bg-background p-3"
            />
          </div>
          <div>
            <Label htmlFor={`${formId}-detail-bio`}>
              {tProfile('editor.detailedIntroduction')}
            </Label>
            <textarea
              id={`${formId}-detail-bio`}
              name="detail_bio"
              rows={5}
              value={form.detail_bio}
              onChange={onBasicChange}
              placeholder={tProfile('artist.detailedIntroductionPlaceholder')}
              className="w-full rounded-md border bg-background p-3"
            />
          </div>
          <div>
            <Label>{tProfile('editor.genres')}</Label>
            <MultiSelect
              options={availableGenres}
              selected={form.genres}
              onChange={onGenresChange}
              placeholder={tProfile('editor.genresPlaceholder')}
              className="w-full"
            />
          </div>
        </form>
      </ProfileEditorSectionCard>
    </TabsContent>
  )
}

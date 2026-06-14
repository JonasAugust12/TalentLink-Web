'use client'

import type { ChangeEventHandler } from 'react'
import { Loader2, Save } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { TabsContent } from '@/components/ui/tabs'

import { ProfileEditorSectionCard } from './ProfileEditorSectionCard'

export interface ArtistContactForm {
  email: string
  phone_number: string
}

export interface ArtistSocialForm {
  facebook_url: string
  instagram_url: string
  youtube_url: string
}

interface ArtistProfileContactTabProps {
  contact: ArtistContactForm
  hasContactChanges: boolean
  hasSocialChanges: boolean
  onContactChange: ChangeEventHandler<HTMLInputElement>
  onSaveContact: () => void | Promise<void>
  onSaveSocial: () => void | Promise<void>
  onSocialChange: ChangeEventHandler<HTMLInputElement>
  savingContact: boolean
  savingSocial: boolean
  social: ArtistSocialForm
}

export function ArtistProfileContactTab({
  contact,
  hasContactChanges,
  hasSocialChanges,
  onContactChange,
  onSaveContact,
  onSaveSocial,
  onSocialChange,
  savingContact,
  savingSocial,
  social,
}: ArtistProfileContactTabProps) {
  const tCommon = useTranslations('Common')
  const tProfile = useTranslations('Profile')

  return (
    <TabsContent value="contact" className="space-y-8">
      <ProfileEditorSectionCard
        title={tProfile('editor.contact')}
        description={tProfile('editor.contactDesc')}
        action={
          <Button onClick={onSaveContact} disabled={savingContact || !hasContactChanges}>
            {savingContact ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {savingContact ? tProfile('editor.saving') : tProfile('editor.saveContact')}
          </Button>
        }
      >
        <div className="space-y-4">
          <div>
            <Label htmlFor="email">{tCommon('email')} *</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={contact.email}
              onChange={onContactChange}
              required
            />
          </div>
          <div>
            <Label htmlFor="phone_number">{tCommon('phoneNumber')} *</Label>
            <Input
              id="phone_number"
              name="phone_number"
              type="tel"
              autoComplete="tel"
              value={contact.phone_number}
              onChange={onContactChange}
              required
            />
          </div>
        </div>
      </ProfileEditorSectionCard>

      <ProfileEditorSectionCard
        title={tProfile('editor.socialMedia')}
        description={tProfile('editor.socialMediaDesc')}
        action={
          <Button onClick={onSaveSocial} disabled={savingSocial || !hasSocialChanges}>
            {savingSocial ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {savingSocial ? tProfile('editor.saving') : tProfile('editor.saveLinks')}
          </Button>
        }
      >
        <div className="space-y-4">
          <div>
            <Label htmlFor="youtube_url">YouTube</Label>
            <Input
              id="youtube_url"
              name="youtube_url"
              type="url"
              placeholder="https://youtube.com/..."
              value={social.youtube_url}
              onChange={onSocialChange}
            />
          </div>
          <div>
            <Label htmlFor="instagram_url">Instagram</Label>
            <Input
              id="instagram_url"
              name="instagram_url"
              type="url"
              placeholder="https://instagram.com/..."
              value={social.instagram_url}
              onChange={onSocialChange}
            />
          </div>
          <div>
            <Label htmlFor="facebook_url">Facebook</Label>
            <Input
              id="facebook_url"
              name="facebook_url"
              type="url"
              placeholder="https://facebook.com/..."
              value={social.facebook_url}
              onChange={onSocialChange}
            />
          </div>
        </div>
      </ProfileEditorSectionCard>
    </TabsContent>
  )
}

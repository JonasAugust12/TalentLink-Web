import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Tabs } from '@/components/ui/tabs'

import { ArtistProfileContactTab } from './ArtistProfileContactTab'

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

function renderContactTab({ hasChanges = false }: { hasChanges?: boolean } = {}) {
  const onContactChange = vi.fn()
  const onSaveContact = vi.fn()
  const onSaveSocial = vi.fn()
  const onSocialChange = vi.fn()

  render(
    <Tabs defaultValue="contact">
      <ArtistProfileContactTab
        contact={{ email: 'artist@example.com', phone_number: '+123456789' }}
        hasContactChanges={hasChanges}
        hasSocialChanges={hasChanges}
        onContactChange={onContactChange}
        onSaveContact={onSaveContact}
        onSaveSocial={onSaveSocial}
        onSocialChange={onSocialChange}
        savingContact={false}
        savingSocial={false}
        social={{
          facebook_url: '',
          instagram_url: '',
          youtube_url: '',
        }}
      />
    </Tabs>,
  )

  return { onContactChange, onSaveContact, onSaveSocial, onSocialChange }
}

describe('ArtistProfileContactTab', () => {
  it('keeps save actions disabled until their forms change', () => {
    renderContactTab()

    expect(screen.getByRole('button', { name: 'editor.saveContact' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'editor.saveLinks' })).toBeDisabled()
    expect(screen.getByLabelText(/email/)).toHaveAttribute('autocomplete', 'email')
    expect(screen.getByLabelText(/phoneNumber/)).toHaveAttribute('autocomplete', 'tel')
  })

  it('forwards field changes and save actions to the editor', () => {
    const handlers = renderContactTab({ hasChanges: true })

    fireEvent.change(screen.getByLabelText(/email/), {
      target: { value: 'updated@example.com' },
    })
    fireEvent.change(screen.getByLabelText('YouTube'), {
      target: { value: 'https://youtube.com/@artist' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'editor.saveContact' }))
    fireEvent.click(screen.getByRole('button', { name: 'editor.saveLinks' }))

    expect(handlers.onContactChange).toHaveBeenCalled()
    expect(handlers.onSocialChange).toHaveBeenCalled()
    expect(handlers.onSaveContact).toHaveBeenCalledOnce()
    expect(handlers.onSaveSocial).toHaveBeenCalledOnce()
  })
})

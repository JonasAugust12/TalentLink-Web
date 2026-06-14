import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ProfileEditorLoadingState } from './ProfileEditorLoadingState'
import { ProfileEditorShell } from './ProfileEditorShell'

describe('ProfileEditorShell', () => {
  it('renders the editor heading and content in a shared page shell', () => {
    render(
      <ProfileEditorShell
        eyebrow="Profile settings"
        title="Manage profile"
        description="Keep your public profile current."
      >
        <div>Editor content</div>
      </ProfileEditorShell>,
    )

    expect(screen.getByText('Profile settings')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Manage profile' })).toBeInTheDocument()
    expect(screen.getByText('Keep your public profile current.')).toBeInTheDocument()
    expect(screen.getByText('Editor content')).toBeInTheDocument()
  })

  it('renders the configured tabs while profile data loads', () => {
    render(
      <ProfileEditorLoadingState
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'media', label: 'Media' },
        ]}
      />,
    )

    expect(screen.getByRole('tab', { name: 'Overview' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Media' })).toBeInTheDocument()
    expect(screen.getByLabelText('Loading profile editor')).toBeInTheDocument()
  })
})

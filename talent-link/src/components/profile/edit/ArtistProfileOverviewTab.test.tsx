import { createElement, type ComponentProps } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Tabs } from '@/components/ui/tabs'

import { ArtistProfileOverviewTab } from './ArtistProfileOverviewTab'

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

type MockImageProps = Omit<ComponentProps<'img'>, 'src'> & {
  src: string | { src: string }
  unoptimized?: boolean
}

vi.mock('next/image', () => ({
  default: (mockProps: MockImageProps) => {
    const { src, unoptimized, ...props } = mockProps
    void unoptimized
    return createElement('img', {
      ...props,
      src: typeof src === 'string' ? src : src.src,
    })
  },
}))

function renderOverview({ hasBasicChanges = true } = {}) {
  const onBasicChange = vi.fn()
  const onSaveBasic = vi.fn()

  render(
    <Tabs defaultValue="overview">
      <ArtistProfileOverviewTab
        avatarPreviewUrl={null}
        avatarUrl="/avatar.jpg"
        availableGenres={[{ label: 'Electronic', value: 'Electronic' }]}
        cacheBust={123}
        coverPreviewUrl={null}
        coverUrl="/cover.jpg"
        form={{
          brief_bio: 'Producer and live performer',
          city: 'Ho Chi Minh City',
          country: '',
          detail_bio: 'Detailed artist biography',
          display_name: 'BÔN',
          genres: ['Electronic'],
        }}
        genres={['Electronic']}
        hasBasicChanges={hasBasicChanges}
        hasPendingImages={false}
        name="BÔN"
        onAvatarFileChange={vi.fn()}
        onBasicChange={onBasicChange}
        onCoverFileChange={vi.fn()}
        onGenresChange={vi.fn()}
        onSaveBasic={onSaveBasic}
        onSaveImages={vi.fn()}
        savingBasic={false}
        savingImages={false}
      />
    </Tabs>,
  )

  return { onBasicChange, onSaveBasic }
}

describe('ArtistProfileOverviewTab', () => {
  it('renders identity details without dangling location separators', () => {
    renderOverview({ hasBasicChanges: false })

    expect(screen.getByRole('heading', { name: 'BÔN' })).toBeInTheDocument()
    expect(screen.getByText('Ho Chi Minh City')).toBeInTheDocument()
    expect(screen.queryByText('Ho Chi Minh City,')).not.toBeInTheDocument()
    expect(screen.getAllByText('Electronic').length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: 'editor.saveChanges' })).toBeDisabled()
  })

  it('submits the shared basic profile form', () => {
    const { onBasicChange, onSaveBasic } = renderOverview()

    fireEvent.change(screen.getByLabelText(/editor.stageName/), {
      target: { value: 'Updated artist' },
    })
    const form = screen.getByLabelText(/editor.stageName/).closest('form')
    expect(form).not.toBeNull()
    fireEvent.submit(form!)

    expect(onBasicChange).toHaveBeenCalled()
    expect(onSaveBasic).toHaveBeenCalledOnce()
    expect(screen.getByLabelText(/city/)).toHaveAttribute('autocomplete', 'address-level2')
    expect(screen.getByLabelText(/country/)).toHaveAttribute('autocomplete', 'country-name')
  })
})

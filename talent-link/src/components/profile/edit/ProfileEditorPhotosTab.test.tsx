import { createElement, type ComponentProps } from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Tabs } from '@/components/ui/tabs'
import type { Media } from '@/types/media'

import { ProfileEditorPhotosTab } from './ProfileEditorPhotosTab'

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

function createMedia(): Media {
  return {
    id: 'media-1',
    user_id: 'user-1',
    file_name: 'performance.jpg',
    file_size: 100,
    file_url: 'https://media.example.com/performance.jpg?size=large',
    mime_type: 'image/jpeg',
    media_type: 'portfolio',
    width: 1200,
    height: 800,
    created_at: '2026-06-14T00:00:00.000Z',
    updated_at: '2026-06-14T01:00:00.000Z',
  }
}

function renderPhotosTab({ gallery = [] }: { gallery?: Media[] } = {}) {
  const onDeleteMedia = vi.fn()

  render(
    <Tabs defaultValue="media">
      <ProfileEditorPhotosTab
        avatarPreviewUrl={null}
        avatarUrl={null}
        cacheBust={123}
        coverPreviewUrl={null}
        coverUrl={null}
        deletingId={null}
        emptyGalleryText="No photos yet"
        gallery={gallery}
        galleryDescription="Show your best work"
        hasPendingImages={false}
        onAddGallery={vi.fn()}
        onAvatarFileChange={vi.fn()}
        onCoverFileChange={vi.fn()}
        onDeleteMedia={onDeleteMedia}
        onSaveImages={vi.fn()}
        savingImages={false}
        uploadingGallery={false}
      />
    </Tabs>,
  )

  return { onDeleteMedia }
}

describe('ProfileEditorPhotosTab', () => {
  it('shows stable empty and pending-image states', () => {
    renderPhotosTab()

    expect(screen.getByText('No photos yet')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'editor.savePhotos' })).toBeDisabled()
    expect(screen.getByText('Show your best work')).toBeInTheDocument()
  })

  it('normalizes gallery URLs and exposes an accessible delete action', () => {
    const { onDeleteMedia } = renderPhotosTab({ gallery: [createMedia()] })

    expect(screen.getByAltText('performance.jpg')).toHaveAttribute(
      'src',
      'https://media.example.com/performance.jpg?size=large&v=2026-06-14T01%3A00%3A00.000Z',
    )

    fireEvent.click(screen.getByRole('button', { name: 'editor.deleteImageTitle' }))
    expect(onDeleteMedia).toHaveBeenCalledWith('media-1')
  })
})

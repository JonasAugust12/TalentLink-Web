import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { VideoItem } from '@/types/video'

import { ArtistVideoPortfolioSection } from './ArtistVideoPortfolioSection'

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

const video: VideoItem = {
  id: 'video-1',
  created_at: '2026-06-14T00:00:00.000Z',
  title: 'Live set',
  user_id: 'user-1',
  video_url: '/uploads/live-set.mp4',
}

describe('ArtistVideoPortfolioSection', () => {
  it('renders admin video portfolios without unsupported actions', () => {
    render(
      <ArtistVideoPortfolioSection
        canAdd={false}
        canDelete={false}
        canEdit={false}
        locale="en-US"
        videos={[video]}
      />,
    )

    expect(screen.getByText('Live set')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('forwards supported portfolio actions', () => {
    const onAdd = vi.fn()
    const onDelete = vi.fn()
    const onEdit = vi.fn()

    render(
      <ArtistVideoPortfolioSection
        locale="en-US"
        onAdd={onAdd}
        onDelete={onDelete}
        onEdit={onEdit}
        videos={[video]}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'artist.addVideo' }))
    fireEvent.click(screen.getByRole('button', { name: 'edit' }))
    fireEvent.click(screen.getByRole('button', { name: 'delete' }))

    expect(onAdd).toHaveBeenCalledOnce()
    expect(onEdit).toHaveBeenCalledWith(video)
    expect(onDelete).toHaveBeenCalledWith('video-1')
  })
})

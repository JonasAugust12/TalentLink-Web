import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Tabs } from '@/components/ui/tabs'
import type { Experience } from '@/types/experience'

import { ArtistExperienceTab, type ArtistExperienceForm } from './ArtistExperienceTab'

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => key,
}))

const emptyForm: ArtistExperienceForm = {
  description: '',
  end_date: '',
  genres: [],
  portfolio_url: '',
  start_date: '',
  title: '',
}

const experience: Experience = {
  id: 'experience-1',
  user_id: 'user-1',
  title: 'Festival performance',
  description: 'Main-stage live set',
  start_date: '2026-06-01T00:00:00.000Z',
  genres: [{ id: 'electronic', name: 'Electronic' }],
}

function renderExperienceTab({ canManage = true }: { canManage?: boolean } = {}) {
  const onDelete = vi.fn()
  const onEdit = vi.fn()
  const onSave = vi.fn()

  render(
    <Tabs defaultValue="experience">
      <ArtistExperienceTab
        availableGenres={[{ label: 'Electronic', value: 'Electronic' }]}
        canDelete={canManage}
        canEdit={canManage}
        deletingId={null}
        experiences={[experience]}
        form={{ ...emptyForm, title: 'New experience' }}
        locale="en-US"
        onCancelEdit={vi.fn()}
        onDelete={onDelete}
        onEdit={onEdit}
        onFormChange={vi.fn()}
        onSave={onSave}
        saving={false}
      />
    </Tabs>,
  )

  return { onDelete, onEdit, onSave }
}

describe('ArtistExperienceTab', () => {
  it('shows existing admin experiences without unsupported edit and delete actions', () => {
    renderExperienceTab({ canManage: false })

    expect(screen.getByText('Festival performance')).toBeInTheDocument()
    expect(screen.getByText('Electronic')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'edit' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'delete' })).not.toBeInTheDocument()
  })

  it('forwards supported experience actions', () => {
    const handlers = renderExperienceTab()

    fireEvent.click(screen.getByRole('button', { name: 'edit' }))
    fireEvent.click(screen.getByRole('button', { name: 'delete' }))
    const form = screen.getByLabelText(/artist.expTitle/).closest('form')
    expect(form).not.toBeNull()
    fireEvent.submit(form!)

    expect(handlers.onEdit).toHaveBeenCalledWith(experience)
    expect(handlers.onDelete).toHaveBeenCalledWith('experience-1')
    expect(handlers.onSave).toHaveBeenCalledOnce()
  })
})

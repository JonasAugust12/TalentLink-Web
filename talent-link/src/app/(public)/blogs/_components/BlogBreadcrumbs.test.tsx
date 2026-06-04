import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import BlogBreadcrumbs from './BlogBreadcrumbs'

describe('BlogBreadcrumbs', () => {
  it('renders linked ancestors and the current page label', () => {
    render(
      <BlogBreadcrumbs
        items={[{ label: 'Blogs', href: '/blogs' }, { label: 'Music Marketing' }]}
      />,
    )

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Blogs' })).toHaveAttribute('href', '/blogs')
    expect(screen.getByText('Music Marketing')).toBeInTheDocument()
  })
})

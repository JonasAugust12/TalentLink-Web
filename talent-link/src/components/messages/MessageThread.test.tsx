import { createElement, type ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import MessageThread, { type ThreadMessage } from './MessageThread'

vi.mock('next-intl', () => ({
  useTranslations: () => (key: string) => {
    if (key === 'attachedImage') return 'Attached image'
    return key
  },
}))

type MockImageProps = Omit<ComponentProps<'img'>, 'src'> & {
  src: string | { src: string }
  unoptimized?: boolean
}

vi.mock('next/image', () => ({
  default: (mockProps: MockImageProps) => {
    const { src, unoptimized, ...props } = mockProps
    void unoptimized
    const imageSrc = typeof src === 'string' ? src : src.src
    return createElement('img', { ...props, src: imageSrc })
  },
}))

describe('MessageThread', () => {
  it('aligns own image attachments and text bubbles to the same edge', () => {
    const messages: ThreadMessage[] = [
      {
        id: 'message-1',
        senderId: 'current-user',
        senderName: 'Current User',
        content: 'ok',
        timestamp: 'Just now',
        isOwn: true,
      },
      {
        id: 'message-2',
        senderId: 'current-user',
        senderName: 'Current User',
        content: 'check',
        timestamp: 'Just now',
        isOwn: true,
        attachmentUrl: '/uploads/mix-cover.png',
        attachmentType: 'image',
      },
    ]

    render(<MessageThread messages={messages} onDeleteMessage={vi.fn()} onEditMessage={vi.fn()} />)

    const image = screen.getByAltText('Attached image')

    expect(image.parentElement).toHaveClass('group', 'relative')
    expect(image.parentElement).not.toHaveClass('mr-7')
    expect(image.parentElement?.parentElement).toHaveClass('items-end')
    expect(screen.getByText('ok').closest('.group')).toHaveClass('relative')
    expect(
      screen.getAllByRole('button').some((button) => button.className.includes('-left-8')),
    ).toBe(true)
    expect(screen.getByText('check')).toBeInTheDocument()
  })
})

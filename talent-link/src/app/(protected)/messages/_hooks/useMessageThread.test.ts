import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { messageService } from '@/services/messageService'
import type { Message } from '@/types/message'

import { useMessageThread } from './useMessageThread'

vi.mock('@/services/messageService', () => ({
  messageService: {
    deleteMessage: vi.fn(),
    getMessages: vi.fn(),
    markConversationAsRead: vi.fn(),
    updateMessage: vi.fn(),
  },
}))

const olderMessage: Message = {
  id: 'message-1',
  conversationId: 'conversation-1',
  senderId: 'current-user',
  content: 'First',
  isRead: true,
  createdAt: '2026-06-13T10:00:00.000Z',
  updatedAt: '2026-06-13T10:00:00.000Z',
}

const newerMessage: Message = {
  id: 'message-2',
  conversationId: 'conversation-1',
  senderId: 'other-user',
  content: 'Second',
  isRead: false,
  createdAt: '2026-06-13T10:05:00.000Z',
  updatedAt: '2026-06-13T10:05:00.000Z',
}

describe('useMessageThread', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      callback(0)
      return 0
    })
    vi.mocked(messageService.getMessages).mockResolvedValue([])
    vi.mocked(messageService.markConversationAsRead).mockResolvedValue()
  })

  it('loads selected conversation messages from oldest to newest and marks them read', async () => {
    const onConversationRead = vi.fn()
    vi.mocked(messageService.getMessages).mockResolvedValue([newerMessage, olderMessage])

    const { result } = renderHook(() =>
      useMessageThread({
        currentUserId: 'current-user',
        onConversationRead,
        selectedConversationId: 'conversation-1',
      }),
    )

    await waitFor(() => {
      expect(result.current.messages.map((message) => message.id)).toEqual([
        'message-1',
        'message-2',
      ])
    })

    expect(messageService.getMessages).toHaveBeenCalledWith('conversation-1')
    expect(messageService.markConversationAsRead).toHaveBeenCalledWith('conversation-1')
    expect(onConversationRead).toHaveBeenCalledWith('conversation-1')
  })

  it('appends only active incoming messages and ignores duplicates', async () => {
    const onConversationRead = vi.fn()

    const { result } = renderHook(() =>
      useMessageThread({
        currentUserId: 'current-user',
        onConversationRead,
        selectedConversationId: 'conversation-1',
      }),
    )

    await waitFor(() => {
      expect(messageService.markConversationAsRead).toHaveBeenCalledWith('conversation-1')
    })

    let appended = false
    let ignored = true

    act(() => {
      appended = result.current.appendIncomingMessage(newerMessage)
      result.current.appendIncomingMessage(newerMessage)
      ignored = result.current.appendIncomingMessage({
        ...newerMessage,
        id: 'message-3',
        conversationId: 'conversation-2',
      })
    })

    expect(appended).toBe(true)
    expect(ignored).toBe(false)
    expect(result.current.messages.map((message) => message.id)).toEqual(['message-2'])
  })

  it('edits and deletes messages through the message service', async () => {
    const onConversationRead = vi.fn()
    vi.mocked(messageService.getMessages).mockResolvedValue([olderMessage])
    vi.mocked(messageService.updateMessage).mockResolvedValue({
      ...olderMessage,
      content: 'Updated',
    })
    vi.mocked(messageService.deleteMessage).mockResolvedValue()

    const { result } = renderHook(() =>
      useMessageThread({
        currentUserId: 'current-user',
        onConversationRead,
        selectedConversationId: 'conversation-1',
      }),
    )

    await waitFor(() => {
      expect(result.current.messages).toHaveLength(1)
    })

    await act(async () => {
      await result.current.editMessage('message-1', 'Updated')
    })

    expect(messageService.updateMessage).toHaveBeenCalledWith('message-1', { content: 'Updated' })
    expect(result.current.messages[0].content).toBe('Updated')

    await act(async () => {
      await result.current.deleteMessage('message-1')
    })

    expect(messageService.deleteMessage).toHaveBeenCalledWith('message-1')
    expect(result.current.messages).toEqual([])
  })
})

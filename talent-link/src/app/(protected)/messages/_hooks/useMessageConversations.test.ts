import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { messageService } from '@/services/messageService'
import type { Conversation, Message } from '@/types/message'

import { useMessageConversations } from './useMessageConversations'

vi.mock('@/services/messageService', () => ({
  messageService: {
    getConversations: vi.fn(),
    getUnreadCount: vi.fn(),
  },
}))

const oldMessage: Message = {
  id: 'message-old',
  conversationId: 'conversation-old',
  senderId: 'other-user',
  content: 'Old message',
  isRead: false,
  createdAt: '2026-06-13T10:00:00.000Z',
  updatedAt: '2026-06-13T10:00:00.000Z',
}

const newerMessage: Message = {
  id: 'message-new',
  conversationId: 'conversation-old',
  senderId: 'other-user',
  content: 'New message',
  isRead: false,
  createdAt: '2026-06-13T13:00:00.000Z',
  updatedAt: '2026-06-13T13:00:00.000Z',
}

const conversations: Conversation[] = [
  {
    id: 'conversation-old',
    isGroup: false,
    createdAt: '2026-06-13T10:00:00.000Z',
    updatedAt: '2026-06-13T10:00:00.000Z',
    participants: [],
    lastMessage: oldMessage,
  },
  {
    id: 'conversation-new',
    isGroup: false,
    createdAt: '2026-06-13T12:00:00.000Z',
    updatedAt: '2026-06-13T12:00:00.000Z',
    participants: [],
  },
]

describe('useMessageConversations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(messageService.getConversations).mockResolvedValue([])
    vi.mocked(messageService.getUnreadCount).mockResolvedValue(0)
  })

  it('loads conversations with unread counts and sorts by recent activity', async () => {
    vi.mocked(messageService.getConversations).mockResolvedValue(conversations)
    vi.mocked(messageService.getUnreadCount).mockImplementation(async (conversationId) =>
      conversationId === 'conversation-old' ? 2 : 0,
    )

    const { result } = renderHook(() => useMessageConversations())

    await waitFor(() => {
      expect(result.current.loadingConversations).toBe(false)
    })

    expect(messageService.getConversations).toHaveBeenCalled()
    expect(messageService.getUnreadCount).toHaveBeenCalledWith('conversation-old')
    expect(messageService.getUnreadCount).toHaveBeenCalledWith('conversation-new')
    expect(result.current.conversations.map((conversation) => conversation.id)).toEqual([
      'conversation-new',
      'conversation-old',
    ])
    expect(result.current.conversations[1].unreadCount).toBe(2)
  })

  it('selects, marks read, removes, and clears the active conversation', async () => {
    vi.mocked(messageService.getConversations).mockResolvedValue([conversations[0]])

    const { result } = renderHook(() => useMessageConversations())

    await waitFor(() => {
      expect(result.current.conversations).toHaveLength(1)
    })

    act(() => {
      result.current.selectConversation('conversation-old')
      result.current.markConversationRead('conversation-old')
    })

    expect(result.current.selectedConversationId).toBe('conversation-old')
    expect(result.current.selectedConversation?.id).toBe('conversation-old')
    expect(result.current.conversations[0].unreadCount).toBe(0)

    act(() => {
      result.current.removeConversation('conversation-old')
    })

    expect(result.current.conversations).toEqual([])
    expect(result.current.selectedConversationId).toBeNull()
  })

  it('applies new messages to conversation previews and unread counts', async () => {
    vi.mocked(messageService.getConversations).mockResolvedValue(conversations)
    vi.mocked(messageService.getUnreadCount).mockImplementation(async (conversationId) =>
      conversationId === 'conversation-old' ? 1 : 0,
    )

    const { result } = renderHook(() => useMessageConversations())

    await waitFor(() => {
      expect(result.current.conversations).toHaveLength(2)
    })

    act(() => {
      result.current.applyMessageToConversation(newerMessage, { isActiveConversation: false })
    })

    expect(result.current.conversations[0]).toMatchObject({
      id: 'conversation-old',
      lastMessage: newerMessage,
      unreadCount: 2,
    })

    act(() => {
      result.current.applyMessageToConversation(
        {
          ...newerMessage,
          id: 'message-newer-active',
          conversationId: 'conversation-new',
          createdAt: '2026-06-13T14:00:00.000Z',
          updatedAt: '2026-06-13T14:00:00.000Z',
        },
        { isActiveConversation: true },
      )
    })

    expect(result.current.conversations[0]).toMatchObject({
      id: 'conversation-new',
      unreadCount: 0,
    })
  })
})

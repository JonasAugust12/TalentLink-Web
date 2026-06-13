import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useSocket } from '@/hooks/useSocket'
import type { Message } from '@/types/message'

import { useMessageSocketSession } from './useMessageSocketSession'

vi.mock('@/hooks/useSocket', () => ({
  useSocket: vi.fn(),
}))

type SocketOptions = {
  onNewMessage?: (message: Message) => void
  onTyping?: (data: { conversationId: string; userId: string; isTyping: boolean }) => void
}

const joinConversation = vi.fn()
const leaveConversation = vi.fn()
const sendTyping = vi.fn()
const onlineUsers = new Set(['online-user'])
let socketOptions: SocketOptions = {}

const message: Message = {
  id: 'message-1',
  conversationId: 'conversation-1',
  senderId: 'other-user',
  content: 'Hello',
  isRead: false,
  createdAt: '2026-06-14T10:00:00.000Z',
  updatedAt: '2026-06-14T10:00:00.000Z',
}

describe('useMessageSocketSession', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    socketOptions = {}
    vi.mocked(useSocket).mockImplementation((options) => {
      socketOptions = options as SocketOptions
      return {
        isConnected: true,
        joinConversation,
        leaveConversation,
        onlineUsers,
        sendMessage: vi.fn(),
        sendTyping,
        socket: null,
      }
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('joins the selected conversation, retries once, and leaves on conversation change', () => {
    const onConversationMessage = vi.fn()
    const onThreadMessage = vi.fn(() => true)

    const { rerender, unmount } = renderHook(
      ({ selectedConversationId }) =>
        useMessageSocketSession({
          currentUserId: 'current-user',
          onConversationMessage,
          onThreadMessage,
          selectedConversationId,
        }),
      { initialProps: { selectedConversationId: 'conversation-1' } },
    )

    expect(joinConversation).toHaveBeenCalledWith('conversation-1')

    act(() => {
      vi.advanceTimersByTime(500)
    })

    expect(joinConversation).toHaveBeenCalledTimes(2)

    rerender({ selectedConversationId: 'conversation-2' })

    expect(leaveConversation).toHaveBeenCalledWith('conversation-1')
    expect(joinConversation).toHaveBeenCalledWith('conversation-2')

    unmount()

    expect(leaveConversation).toHaveBeenCalledWith('conversation-2')
  })

  it('delegates incoming messages with active conversation state', () => {
    const onConversationMessage = vi.fn()
    const onThreadMessage = vi.fn(() => true)

    renderHook(() =>
      useMessageSocketSession({
        currentUserId: 'current-user',
        onConversationMessage,
        onThreadMessage,
        selectedConversationId: 'conversation-1',
      }),
    )

    act(() => {
      socketOptions.onNewMessage?.(message)
    })

    expect(onThreadMessage).toHaveBeenCalledWith(message)
    expect(onConversationMessage).toHaveBeenCalledWith(message, {
      isActiveConversation: true,
    })
  })

  it('tracks typing state only for the selected conversation and other users', () => {
    const onConversationMessage = vi.fn()
    const onThreadMessage = vi.fn(() => true)

    const { result } = renderHook(() =>
      useMessageSocketSession({
        currentUserId: 'current-user',
        onConversationMessage,
        onThreadMessage,
        selectedConversationId: 'conversation-1',
      }),
    )

    act(() => {
      socketOptions.onTyping?.({
        conversationId: 'conversation-2',
        isTyping: true,
        userId: 'other-user',
      })
      socketOptions.onTyping?.({
        conversationId: 'conversation-1',
        isTyping: true,
        userId: 'current-user',
      })
    })

    expect(result.current.typingUser).toBeNull()

    act(() => {
      socketOptions.onTyping?.({
        conversationId: 'conversation-1',
        isTyping: true,
        userId: 'other-user',
      })
    })

    expect(result.current.typingUser).toBe('other-user')

    act(() => {
      socketOptions.onTyping?.({
        conversationId: 'conversation-1',
        isTyping: false,
        userId: 'other-user',
      })
    })

    expect(result.current.typingUser).toBeNull()
    expect(result.current.onlineUsers).toBe(onlineUsers)
    expect(result.current.sendTyping).toBe(sendTyping)
  })
})

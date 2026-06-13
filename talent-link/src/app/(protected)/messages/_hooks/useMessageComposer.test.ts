import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { messageService } from '@/services/messageService'
import type { Message } from '@/types/message'

import { useMessageComposer } from './useMessageComposer'

vi.mock('@/services/messageService', () => ({
  messageService: {
    sendMessage: vi.fn(),
    uploadFile: vi.fn(),
  },
}))

const sentMessage: Message = {
  id: 'message-1',
  conversationId: 'conversation-1',
  senderId: 'current-user',
  content: 'Hello',
  isRead: false,
  createdAt: '2026-06-13T12:00:00.000Z',
  updatedAt: '2026-06-13T12:00:00.000Z',
}

describe('useMessageComposer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('does not send when there is no text or selected file', async () => {
    const onMessageSent = vi.fn()
    const onTyping = vi.fn()

    const { result } = renderHook(() =>
      useMessageComposer({
        selectedConversationId: 'conversation-1',
        onMessageSent,
        onTyping,
      }),
    )

    await act(async () => {
      await result.current.sendMessage()
    })

    expect(messageService.sendMessage).not.toHaveBeenCalled()
    expect(onMessageSent).not.toHaveBeenCalled()
  })

  it('notifies typing state while editing and blurring the input', () => {
    const onMessageSent = vi.fn()
    const onTyping = vi.fn()

    const { result } = renderHook(() =>
      useMessageComposer({
        selectedConversationId: 'conversation-1',
        onMessageSent,
        onTyping,
      }),
    )

    act(() => {
      result.current.changeMessageInput('Hello')
      result.current.blurMessageInput()
    })

    expect(result.current.messageInput).toBe('Hello')
    expect(onTyping).toHaveBeenNthCalledWith(1, 'conversation-1', true)
    expect(onTyping).toHaveBeenNthCalledWith(2, 'conversation-1', false)
  })

  it('uploads selected media and sends the message with attachment metadata', async () => {
    const onMessageSent = vi.fn()
    const onTyping = vi.fn()
    const file = new File(['cover'], 'cover.png', { type: 'image/png' })

    vi.mocked(messageService.uploadFile).mockResolvedValue({
      filename: 'cover.png',
      mimetype: 'image/png',
      size: 5,
      url: '/uploads/cover.png',
    })
    vi.mocked(messageService.sendMessage).mockResolvedValue({
      ...sentMessage,
      attachmentType: 'image',
      attachmentUrl: '/uploads/cover.png',
    })

    const { result } = renderHook(() =>
      useMessageComposer({
        selectedConversationId: 'conversation-1',
        onMessageSent,
        onTyping,
      }),
    )

    act(() => {
      result.current.changeMessageInput('Hello')
      result.current.setSelectedFile(file)
    })

    await act(async () => {
      await result.current.sendMessage()
    })

    expect(messageService.uploadFile).toHaveBeenCalledWith(file, 'messages')
    expect(messageService.sendMessage).toHaveBeenCalledWith({
      attachmentType: 'image',
      attachmentUrl: '/uploads/cover.png',
      content: 'Hello',
      conversationId: 'conversation-1',
    })
    expect(onMessageSent).toHaveBeenCalledWith({
      ...sentMessage,
      attachmentType: 'image',
      attachmentUrl: '/uploads/cover.png',
    })
    expect(result.current.messageInput).toBe('')
    expect(result.current.selectedFile).toBeNull()
  })
})

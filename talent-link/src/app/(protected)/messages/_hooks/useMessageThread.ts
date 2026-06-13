'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import {
  isMessageViewportNearBottom,
  shouldAutoScrollForMessage,
  sortMessagesByCreatedAt,
} from '@/lib/messageHelpers'
import { messageService } from '@/services/messageService'
import type { Message } from '@/types/message'

interface UseMessageThreadOptions {
  currentUserId?: string
  onConversationRead: (conversationId: string) => void
  selectedConversationId: string | null
}

export function useMessageThread({
  currentUserId,
  onConversationRead,
  selectedConversationId,
}: UseMessageThreadOptions) {
  const [messages, setMessages] = useState<Message[]>([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const threadContainerRef = useRef<HTMLDivElement | null>(null)
  const shouldStickToBottomRef = useRef(true)

  const updateStickToBottomState = useCallback(() => {
    const container = threadContainerRef.current
    if (!container) return

    shouldStickToBottomRef.current = isMessageViewportNearBottom(container)
  }, [])

  const scrollThreadToBottom = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const container = threadContainerRef.current
    if (!container) return

    container.scrollTo({ top: container.scrollHeight, behavior })
  }, [])

  const appendMessage = useCallback((message: Message) => {
    setMessages((prev) => {
      if (prev.some((existingMessage) => existingMessage.id === message.id)) return prev
      return sortMessagesByCreatedAt([...prev, message])
    })
  }, [])

  const appendSentMessage = useCallback(
    (message: Message) => {
      shouldStickToBottomRef.current = true
      appendMessage(message)
    },
    [appendMessage],
  )

  const appendIncomingMessage = useCallback(
    (message: Message) => {
      const isActiveConversation = message.conversationId === selectedConversationId

      if (!isActiveConversation) {
        return false
      }

      const container = threadContainerRef.current
      const wasNearBottom = container ? isMessageViewportNearBottom(container) : true
      shouldStickToBottomRef.current = shouldAutoScrollForMessage({
        isOwnMessage: message.senderId === currentUserId,
        wasNearBottom,
      })

      appendMessage(message)
      return true
    },
    [appendMessage, currentUserId, selectedConversationId],
  )

  useEffect(() => {
    if (!selectedConversationId) return

    let cancelled = false

    const fetchMessages = async () => {
      try {
        setLoadingMessages(true)
        const data = await messageService.getMessages(selectedConversationId)
        if (cancelled) return

        setMessages(sortMessagesByCreatedAt(data))
        await messageService.markConversationAsRead(selectedConversationId)
        if (!cancelled) {
          onConversationRead(selectedConversationId)
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to fetch messages:', error)
        }
      } finally {
        if (!cancelled) {
          setLoadingMessages(false)
        }
      }
    }

    fetchMessages()

    return () => {
      cancelled = true
    }
  }, [onConversationRead, selectedConversationId])

  useEffect(() => {
    if (!selectedConversationId || loadingMessages) return
    shouldStickToBottomRef.current = true
    scrollThreadToBottom('auto')
  }, [loadingMessages, scrollThreadToBottom, selectedConversationId])

  useEffect(() => {
    if (!messages.length || loadingMessages) return

    if (shouldStickToBottomRef.current) {
      requestAnimationFrame(() => {
        scrollThreadToBottom('smooth')
      })
    }
  }, [loadingMessages, messages, scrollThreadToBottom])

  const editMessage = useCallback(async (messageId: string, newContent: string) => {
    try {
      const updatedMessage = await messageService.updateMessage(messageId, { content: newContent })
      setMessages((prev) =>
        prev.map((message) =>
          message.id === messageId ? { ...message, content: updatedMessage.content } : message,
        ),
      )
    } catch (error) {
      console.error('Failed to edit message:', error)
      throw error
    }
  }, [])

  const deleteMessage = useCallback(async (messageId: string) => {
    try {
      await messageService.deleteMessage(messageId)
      setMessages((prev) => prev.filter((message) => message.id !== messageId))
    } catch (error) {
      console.error('Failed to delete message:', error)
      throw error
    }
  }, [])

  return {
    appendIncomingMessage,
    appendSentMessage,
    deleteMessage,
    editMessage,
    loadingMessages,
    messages,
    threadContainerRef,
    updateStickToBottomState,
  }
}

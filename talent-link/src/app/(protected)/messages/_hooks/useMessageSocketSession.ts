'use client'

import { useEffect, useState } from 'react'

import { useSocket } from '@/hooks/useSocket'
import type { Message } from '@/types/message'

interface UseMessageSocketSessionOptions {
  currentUserId?: string
  onConversationMessage: (message: Message, options: { isActiveConversation: boolean }) => void
  onThreadMessage: (message: Message) => boolean
  selectedConversationId: string | null
}

export function useMessageSocketSession({
  currentUserId,
  onConversationMessage,
  onThreadMessage,
  selectedConversationId,
}: UseMessageSocketSessionOptions) {
  const [typingState, setTypingState] = useState<{
    conversationId: string
    userId: string
  } | null>(null)

  const { joinConversation, leaveConversation, onlineUsers, sendTyping } = useSocket({
    onNewMessage: (message: Message) => {
      const isActiveConversation = onThreadMessage(message)
      onConversationMessage(message, { isActiveConversation })
    },
    onTyping: (data) => {
      if (data.userId === currentUserId) {
        return
      }

      if (data.isTyping) {
        setTypingState({
          conversationId: data.conversationId,
          userId: data.userId,
        })
        return
      }

      setTypingState((current) =>
        current?.conversationId === data.conversationId && current.userId === data.userId
          ? null
          : current,
      )
    },
  })

  useEffect(() => {
    if (!selectedConversationId) return

    joinConversation(selectedConversationId)
    const retryId = setTimeout(() => {
      joinConversation(selectedConversationId)
    }, 500)

    return () => {
      clearTimeout(retryId)
      leaveConversation(selectedConversationId)
    }
  }, [joinConversation, leaveConversation, selectedConversationId])

  return {
    onlineUsers,
    sendTyping,
    typingUser: typingState?.conversationId === selectedConversationId ? typingState.userId : null,
  }
}

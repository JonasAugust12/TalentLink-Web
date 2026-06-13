'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'

import { sortConversationsByRecentActivity } from '@/lib/messageHelpers'
import { messageService } from '@/services/messageService'
import type { Conversation, Message } from '@/types/message'

export function useMessageConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [loadingConversations, setLoadingConversations] = useState(true)

  const fetchUnreadCounts = useCallback(async (items: Conversation[]) => {
    try {
      const conversationsWithUnread = await Promise.all(
        items.map(async (conversation) => {
          try {
            const unread = await messageService.getUnreadCount(conversation.id)
            return { ...conversation, unreadCount: unread ?? 0 }
          } catch (error) {
            console.error(`Failed to fetch unread count for ${conversation.id}:`, error)
            return conversation
          }
        }),
      )
      return conversationsWithUnread
    } catch (error) {
      console.error('Failed to fetch unread counts:', error)
      return items
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const fetchConversations = async () => {
      try {
        setLoadingConversations(true)
        const data = await messageService.getConversations()
        const conversationsWithUnread = await fetchUnreadCounts(data)
        if (!cancelled) {
          setConversations(sortConversationsByRecentActivity(conversationsWithUnread))
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to fetch conversations:', error)
        }
      } finally {
        if (!cancelled) {
          setLoadingConversations(false)
        }
      }
    }

    fetchConversations()

    return () => {
      cancelled = true
    }
  }, [fetchUnreadCounts])

  const selectedConversation = useMemo(
    () => conversations.find((conversation) => conversation.id === selectedConversationId),
    [conversations, selectedConversationId],
  )

  const selectConversation = useCallback((conversationId: string) => {
    setSelectedConversationId(conversationId)
  }, [])

  const clearSelectedConversation = useCallback(() => {
    setSelectedConversationId(null)
  }, [])

  const addConversation = useCallback((conversation: Conversation) => {
    setConversations((prev) =>
      sortConversationsByRecentActivity([
        conversation,
        ...prev.filter((item) => item.id !== conversation.id),
      ]),
    )
  }, [])

  const removeConversation = useCallback((conversationId: string) => {
    setConversations((prev) => prev.filter((conversation) => conversation.id !== conversationId))
    setSelectedConversationId((current) => (current === conversationId ? null : current))
  }, [])

  const markConversationRead = useCallback((conversationId: string) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId ? { ...conversation, unreadCount: 0 } : conversation,
      ),
    )
  }, [])

  const applyMessageToConversation = useCallback(
    (message: Message, { isActiveConversation }: { isActiveConversation: boolean }) => {
      setConversations((prev) => {
        const updated = prev.map((conversation) =>
          conversation.id === message.conversationId
            ? {
                ...conversation,
                lastMessage: message,
                unreadCount: isActiveConversation ? 0 : (conversation.unreadCount ?? 0) + 1,
              }
            : conversation,
        )
        return sortConversationsByRecentActivity(updated)
      })
    },
    [],
  )

  return {
    addConversation,
    applyMessageToConversation,
    clearSelectedConversation,
    conversations,
    loadingConversations,
    markConversationRead,
    removeConversation,
    searchQuery,
    selectedConversation,
    selectedConversationId,
    selectConversation,
    setSearchQuery,
  }
}

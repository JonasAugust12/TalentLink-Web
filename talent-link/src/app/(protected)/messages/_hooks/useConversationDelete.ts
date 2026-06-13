'use client'

import { useCallback, useState } from 'react'

import { messageService } from '@/services/messageService'

interface UseConversationDeleteOptions {
  onDeleteLocal: (conversationId: string) => void
}

export function useConversationDelete({ onDeleteLocal }: UseConversationDeleteOptions) {
  const [conversationDeleteId, setConversationDeleteId] = useState<string | null>(null)
  const [deletingConversation, setDeletingConversation] = useState(false)

  const requestDeleteConversation = useCallback((conversationId: string) => {
    setConversationDeleteId(conversationId)
  }, [])

  const closeDeleteDialog = useCallback(
    (open: boolean) => {
      if (!open && !deletingConversation) {
        setConversationDeleteId(null)
      }
    },
    [deletingConversation],
  )

  const confirmDeleteConversation = useCallback(async () => {
    if (!conversationDeleteId) return

    try {
      setDeletingConversation(true)
      await messageService.deleteConversation(conversationDeleteId)
      onDeleteLocal(conversationDeleteId)
      setConversationDeleteId(null)
    } catch (error) {
      console.error('Failed to delete conversation:', error)
    } finally {
      setDeletingConversation(false)
    }
  }, [conversationDeleteId, onDeleteLocal])

  return {
    closeDeleteDialog,
    confirmDeleteConversation,
    conversationDeleteId,
    deletingConversation,
    requestDeleteConversation,
  }
}

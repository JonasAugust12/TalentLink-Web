'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'

import { findDirectConversationByParticipant } from '@/lib/messageHelpers'
import { messageService } from '@/services/messageService'
import type { Conversation } from '@/types/message'

interface UseMessageRouteIntentOptions {
  conversations: Conversation[]
  currentUserId?: string
  loadingConversations: boolean
  onConversationCreated: (conversation: Conversation) => void
  onPrefillMessage: (message: string) => void
  onSelectConversation: (conversationId: string) => void
}

export function useMessageRouteIntent({
  conversations,
  currentUserId,
  loadingConversations,
  onConversationCreated,
  onPrefillMessage,
  onSelectConversation,
}: UseMessageRouteIntentOptions) {
  const t = useTranslations('MessagesPage')
  const searchParams = useSearchParams()
  const router = useRouter()
  const [creatingConversation, setCreatingConversation] = useState(false)

  useEffect(() => {
    const userId = searchParams.get('userId')
    if (!userId || !currentUserId || userId === currentUserId) return
    if (loadingConversations || creatingConversation) return

    const createOrOpenConversation = async () => {
      try {
        setCreatingConversation(true)

        const existingConversation = findDirectConversationByParticipant(conversations, userId)

        if (existingConversation) {
          onSelectConversation(existingConversation.id)
          router.replace('/messages', { scroll: false })
          return
        }

        const newConversation = await messageService.createConversation({
          isGroup: false,
          participantIds: [userId],
        })

        onConversationCreated(newConversation)
        onSelectConversation(newConversation.id)

        router.replace('/messages', { scroll: false })
      } catch (error) {
        console.error('Failed to create/open conversation:', error)
        router.replace('/messages', { scroll: false })
      } finally {
        setCreatingConversation(false)
      }
    }

    createOrOpenConversation()
  }, [
    conversations,
    creatingConversation,
    currentUserId,
    loadingConversations,
    onConversationCreated,
    onSelectConversation,
    router,
    searchParams,
  ])

  useEffect(() => {
    const jobId = searchParams.get('jobId')
    const jobTitle = searchParams.get('jobTitle')

    if (jobId && jobTitle) {
      onPrefillMessage(t('prefillMessage', { title: jobTitle, id: jobId }))
    }
  }, [onPrefillMessage, searchParams, t])

  return {
    creatingConversation,
  }
}

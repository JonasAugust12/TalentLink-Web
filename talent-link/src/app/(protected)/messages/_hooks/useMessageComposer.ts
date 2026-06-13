'use client'

import { useCallback, useState } from 'react'

import { getAttachmentTypeFromMimeType } from '@/lib/messageHelpers'
import { messageService } from '@/services/messageService'
import type { Message } from '@/types/message'

interface UseMessageComposerOptions {
  selectedConversationId: string | null
  onMessageSent: (message: Message) => void
  onTyping: (conversationId: string, isTyping: boolean) => void
}

export function useMessageComposer({
  selectedConversationId,
  onMessageSent,
  onTyping,
}: UseMessageComposerOptions) {
  const [messageInput, setMessageInput] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [sendingMessage, setSendingMessage] = useState(false)
  const [uploadingFile, setUploadingFile] = useState(false)

  const setPrefillMessage = useCallback((message: string) => {
    setMessageInput(message)
  }, [])

  const changeMessageInput = useCallback(
    (value: string) => {
      setMessageInput(value)

      if (selectedConversationId) {
        onTyping(selectedConversationId, true)
      }
    },
    [onTyping, selectedConversationId],
  )

  const blurMessageInput = useCallback(() => {
    if (selectedConversationId) {
      onTyping(selectedConversationId, false)
    }
  }, [onTyping, selectedConversationId])

  const clearSelectedFile = useCallback(() => {
    setSelectedFile(null)
  }, [])

  const sendMessage = useCallback(async () => {
    if ((!messageInput.trim() && !selectedFile) || !selectedConversationId || sendingMessage) {
      return
    }

    try {
      setSendingMessage(true)

      let attachmentUrl: string | undefined
      let attachmentType: 'image' | 'video' | 'audio' | 'file' | undefined

      if (selectedFile) {
        setUploadingFile(true)
        try {
          const uploadResult = await messageService.uploadFile(selectedFile, 'messages')
          attachmentUrl = uploadResult.url
          attachmentType = getAttachmentTypeFromMimeType(selectedFile.type)
        } catch (error) {
          console.error('Failed to upload file:', error)
        } finally {
          setUploadingFile(false)
        }
      }

      const newMessage = await messageService.sendMessage({
        conversationId: selectedConversationId,
        content: messageInput.trim(),
        attachmentUrl,
        attachmentType,
      })

      onMessageSent(newMessage)
      setMessageInput('')
      setSelectedFile(null)
    } catch (error) {
      console.error('Failed to send message:', error)
    } finally {
      setSendingMessage(false)
    }
  }, [messageInput, onMessageSent, selectedConversationId, selectedFile, sendingMessage])

  return {
    blurMessageInput,
    changeMessageInput,
    clearSelectedFile,
    messageInput,
    selectedFile,
    sendingMessage,
    sendMessage,
    setPrefillMessage,
    setSelectedFile,
    uploadingFile,
  }
}

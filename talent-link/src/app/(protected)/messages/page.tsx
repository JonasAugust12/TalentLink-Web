'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Header from '@/components/public/Header'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  buildThreadMessages,
  findDirectConversationByParticipant,
  getAttachmentTypeFromMimeType,
  getConversationPeer,
  isMessageViewportNearBottom,
  shouldAutoScrollForMessage,
  sortConversationsByRecentActivity,
  sortMessagesByCreatedAt,
} from '@/lib/messageHelpers'
import { messageService } from '@/services/messageService'
import { useAuthStore } from '@/stores/authStore'
import { useSocket } from '@/hooks/useSocket'
import type { Conversation, Message } from '@/types/message'
import { useTranslations } from 'next-intl'
import { ConversationList } from './_components/ConversationList'
import { MessageThreadPanel } from './_components/MessageThreadPanel'

const MessagesPage = () => {
  const t = useTranslations('MessagesPage')
  const commonT = useTranslations('Common')
  const { user } = useAuthStore()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [messageInput, setMessageInput] = useState('')
  const [typingUser, setTypingUser] = useState<string | null>(null)
  const previousConversationRef = useRef<string | null>(null)
  const threadContainerRef = useRef<HTMLDivElement | null>(null)
  const shouldStickToBottomRef = useRef(true)
  const [creatingConversation, setCreatingConversation] = useState(false)
  const [conversationDeleteId, setConversationDeleteId] = useState<string | null>(null)
  const [deletingConversation, setDeletingConversation] = useState(false)

  const messageLabels = useMemo(
    () => ({
      attachment: t('preview.attachment'),
      audio: t('preview.audio'),
      daysAgo: (count: number) => t('time.daysAgo', { count }),
      hoursAgo: (count: number) => t('time.hoursAgo', { count }),
      jobApplication: t('jobApplication'),
      justNow: t('time.justNow'),
      minutesAgo: (count: number) => t('time.minutesAgo', { count }),
      noMessages: t('preview.noMessages'),
      photo: t('preview.photo'),
      unknown: t('preview.unknown'),
      user: t('preview.user'),
      video: t('preview.video'),
      you: t('preview.you'),
    }),
    [t],
  )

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

  const { joinConversation, leaveConversation, sendTyping, onlineUsers } = useSocket({
    onNewMessage: (message: Message) => {
      const isActiveConversation = message.conversationId === selectedConversation

      if (isActiveConversation) {
        const container = threadContainerRef.current
        const wasNearBottom = container ? isMessageViewportNearBottom(container) : true
        shouldStickToBottomRef.current = shouldAutoScrollForMessage({
          isOwnMessage: message.senderId === user?.id,
          wasNearBottom,
        })

        setMessages((prev) => {
          if (prev.some((m) => m.id === message.id)) {
            return prev
          }
          return sortMessagesByCreatedAt([...prev, message])
        })
      }

      setConversations((prev) => {
        const updated = prev.map((conv) =>
          conv.id === message.conversationId
            ? {
                ...conv,
                lastMessage: message,
                unreadCount: isActiveConversation ? 0 : (conv.unreadCount || 0) + 1,
              }
            : conv,
        )
        return sortConversationsByRecentActivity(updated)
      })
    },
    onTyping: (data) => {
      if (data.conversationId === selectedConversation && data.userId !== user?.id) {
        setTypingUser(data.isTyping ? data.userId : null)
      }
    },
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [loadingConversations, setLoadingConversations] = useState(true)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [sendingMessage, setSendingMessage] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadingFile, setUploadingFile] = useState(false)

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
    const fetchConversations = async () => {
      try {
        setLoadingConversations(true)
        const data = await messageService.getConversations()
        const conversationsWithUnread = await fetchUnreadCounts(data)
        setConversations(sortConversationsByRecentActivity(conversationsWithUnread))
      } catch (error) {
        console.error('Failed to fetch conversations:', error)
      } finally {
        setLoadingConversations(false)
      }
    }
    fetchConversations()
  }, [fetchUnreadCounts])

  useEffect(() => {
    const userId = searchParams.get('userId')
    if (!userId || !user?.id || userId === user.id) return
    if (loadingConversations || creatingConversation) return

    const createOrOpenConversation = async () => {
      try {
        setCreatingConversation(true)

        const existingConv = findDirectConversationByParticipant(conversations, userId)

        if (existingConv) {
          setSelectedConversation(existingConv.id)
          router.replace('/messages', { scroll: false })
          return
        }

        const newConversation = await messageService.createConversation({
          isGroup: false,
          participantIds: [userId],
        })

        setConversations((prev) => [newConversation, ...prev])
        setSelectedConversation(newConversation.id)

        router.replace('/messages', { scroll: false })
      } catch (error) {
        console.error('Failed to create/open conversation:', error)
        router.replace('/messages', { scroll: false })
      } finally {
        setCreatingConversation(false)
      }
    }

    createOrOpenConversation()
  }, [searchParams, user, conversations, loadingConversations, creatingConversation, router])

  useEffect(() => {
    const jobId = searchParams.get('jobId')
    const jobTitle = searchParams.get('jobTitle')

    if (jobId && jobTitle) {
      setMessageInput(t('prefillMessage', { title: jobTitle, id: jobId }))
    }
  }, [searchParams, t])

  useEffect(() => {
    if (previousConversationRef.current) {
      leaveConversation(previousConversationRef.current)
    }
    if (selectedConversation) {
      const tryJoin = () => {
        joinConversation(selectedConversation)
        setTimeout(() => {
          joinConversation(selectedConversation)
        }, 500)
      }
      tryJoin()
    }
    previousConversationRef.current = selectedConversation
  }, [selectedConversation, joinConversation, leaveConversation])

  useEffect(() => {
    if (!selectedConversation) return

    const fetchMessages = async () => {
      try {
        setLoadingMessages(true)
        const data = await messageService.getMessages(selectedConversation)
        setMessages(sortMessagesByCreatedAt(data))
        await messageService.markConversationAsRead(selectedConversation)
        setConversations((prev) =>
          prev.map((conv) =>
            conv.id === selectedConversation ? { ...conv, unreadCount: 0 } : conv,
          ),
        )
      } catch (error) {
        console.error('Failed to fetch messages:', error)
      } finally {
        setLoadingMessages(false)
      }
    }
    fetchMessages()
  }, [selectedConversation])

  useEffect(() => {
    if (!selectedConversation || loadingMessages) return
    shouldStickToBottomRef.current = true
    scrollThreadToBottom('auto')
  }, [selectedConversation, loadingMessages, scrollThreadToBottom])

  useEffect(() => {
    if (!messages.length || loadingMessages) return

    if (shouldStickToBottomRef.current) {
      requestAnimationFrame(() => {
        scrollThreadToBottom('smooth')
      })
    }
  }, [messages, loadingMessages, scrollThreadToBottom])

  const handleEditMessage = useCallback(async (messageId: string, newContent: string) => {
    try {
      const updatedMessage = await messageService.updateMessage(messageId, { content: newContent })
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, content: updatedMessage.content } : msg,
        ),
      )
    } catch (error) {
      console.error('Failed to edit message:', error)
      throw error
    }
  }, [])

  const handleDeleteMessage = useCallback(async (messageId: string) => {
    try {
      await messageService.deleteMessage(messageId)
      setMessages((prev) => prev.filter((msg) => msg.id !== messageId))
    } catch (error) {
      console.error('Failed to delete message:', error)
      throw error
    }
  }, [])

  const requestDeleteConversation = useCallback((conversationId: string) => {
    setConversationDeleteId(conversationId)
  }, [])

  const handleConfirmDeleteConversation = useCallback(async () => {
    if (!conversationDeleteId) return

    try {
      setDeletingConversation(true)
      await messageService.deleteConversation(conversationDeleteId)
      setConversations((prev) =>
        prev.filter((conversation) => conversation.id !== conversationDeleteId),
      )
      setSelectedConversation((current) => (current === conversationDeleteId ? null : current))
      setConversationDeleteId(null)
    } catch (error) {
      console.error('Failed to delete conversation:', error)
    } finally {
      setDeletingConversation(false)
    }
  }, [conversationDeleteId])

  const handleSendMessage = useCallback(async () => {
    if ((!messageInput.trim() && !selectedFile) || !selectedConversation || sendingMessage) return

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
        conversationId: selectedConversation,
        content: messageInput.trim(),
        attachmentUrl,
        attachmentType,
      })

      shouldStickToBottomRef.current = true
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMessage.id)) return prev
        return sortMessagesByCreatedAt([...prev, newMessage])
      })
      setMessageInput('')
      setSelectedFile(null)

      setConversations((prev) => {
        const updated = prev.map((conv) =>
          conv.id === selectedConversation
            ? { ...conv, lastMessage: newMessage, unreadCount: 0 }
            : conv,
        )
        return sortConversationsByRecentActivity(updated)
      })
    } catch (error) {
      console.error('Failed to send message:', error)
    } finally {
      setSendingMessage(false)
    }
  }, [messageInput, selectedConversation, sendingMessage, selectedFile])

  const selectedConv = conversations.find((c) => c.id === selectedConversation)
  const selectedConvInfo = selectedConv
    ? getConversationPeer(selectedConv, user?.id, messageLabels.unknown)
    : null

  const otherParticipantId = selectedConv?.participants.find((p) => p.id !== user?.id)?.id
  const isOnline = otherParticipantId ? onlineUsers.has(otherParticipantId) : false

  const formattedMessages = useMemo(
    () =>
      buildThreadMessages({
        currentUserAvatarUrl: user?.avatar_url,
        currentUserDisplayName: user?.display_name,
        currentUserId: user?.id,
        currentUsername: user?.username,
        labels: messageLabels,
        messages,
        selectedConversation: selectedConv,
      }),
    [messageLabels, messages, selectedConv, user],
  )

  return (
    <div className="min-h-screen flex flex-col bg-linear-to-br from-background via-background to-muted/20">
      <Header />

      <main className="flex-1 pt-20">
        <div className="max-w-[1600px] mx-auto px-4 py-6">
          <div
            className="bg-card/95 backdrop-blur-sm rounded-2xl shadow-xl overflow-hidden border border-border/50"
            style={{ height: 'calc(100vh - 180px)' }}
          >
            <div className="flex h-full">
              <ConversationList
                conversations={conversations}
                currentUserId={user?.id}
                loading={loadingConversations}
                searchQuery={searchQuery}
                selectedConversationId={selectedConversation}
                onSearchQueryChange={setSearchQuery}
                onSelectConversation={setSelectedConversation}
              />

              <MessageThreadPanel
                currentUserId={user?.id}
                deletingDisabled={deletingConversation}
                isOnline={isOnline}
                loadingMessages={loadingMessages}
                messageInput={messageInput}
                messages={formattedMessages}
                selectedConversationId={selectedConversation}
                selectedConversationInfo={selectedConvInfo}
                selectedFile={selectedFile}
                sendingMessage={sendingMessage}
                threadContainerRef={threadContainerRef}
                typingUserId={typingUser}
                uploadingFile={uploadingFile}
                onBackToConversations={() => setSelectedConversation(null)}
                onBlurInput={() => {
                  if (selectedConversation) {
                    sendTyping(selectedConversation, false)
                  }
                }}
                onChangeInput={(value) => {
                  setMessageInput(value)
                  if (selectedConversation) {
                    sendTyping(selectedConversation, true)
                  }
                }}
                onClearFile={() => setSelectedFile(null)}
                onDeleteConversation={requestDeleteConversation}
                onDeleteMessage={handleDeleteMessage}
                onEditMessage={handleEditMessage}
                onFileSelect={setSelectedFile}
                onScrollThread={updateStickToBottomState}
                onSendMessage={handleSendMessage}
              />
            </div>
          </div>
        </div>
      </main>

      <AlertDialog
        open={!!conversationDeleteId}
        onOpenChange={(open) => {
          if (!open && !deletingConversation) {
            setConversationDeleteId(null)
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deleteConversationTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('confirmDelete')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingConversation}>
              {commonT('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeleteConversation}
              disabled={deletingConversation}
              className="bg-destructive hover:bg-destructive/90"
            >
              {deletingConversation ? t('deleting') : t('deleteConversation')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default MessagesPage

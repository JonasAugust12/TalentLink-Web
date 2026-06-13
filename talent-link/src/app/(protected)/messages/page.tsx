'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import Header from '@/components/public/Header'
import {
  buildThreadMessages,
  getConversationPeer,
  sortConversationsByRecentActivity,
} from '@/lib/messageHelpers'
import { messageService } from '@/services/messageService'
import { useAuthStore } from '@/stores/authStore'
import { useSocket } from '@/hooks/useSocket'
import type { Conversation, Message } from '@/types/message'
import { ConversationDeleteDialog } from './_components/ConversationDeleteDialog'
import { ConversationList } from './_components/ConversationList'
import { MessageThreadPanel } from './_components/MessageThreadPanel'
import { useConversationDelete } from './_hooks/useConversationDelete'
import { useMessageComposer } from './_hooks/useMessageComposer'
import { useMessageLabels } from './_hooks/useMessageLabels'
import { useMessageRouteIntent } from './_hooks/useMessageRouteIntent'
import { useMessageThread } from './_hooks/useMessageThread'

const MessagesPage = () => {
  const { user } = useAuthStore()
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [typingUser, setTypingUser] = useState<string | null>(null)
  const previousConversationRef = useRef<string | null>(null)

  const messageLabels = useMessageLabels()

  const markConversationReadLocally = useCallback((conversationId: string) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId ? { ...conversation, unreadCount: 0 } : conversation,
      ),
    )
  }, [])

  const {
    appendIncomingMessage,
    appendSentMessage,
    deleteMessage,
    editMessage,
    loadingMessages,
    messages,
    threadContainerRef,
    updateStickToBottomState,
  } = useMessageThread({
    currentUserId: user?.id,
    onConversationRead: markConversationReadLocally,
    selectedConversationId: selectedConversation,
  })

  const { joinConversation, leaveConversation, sendTyping, onlineUsers } = useSocket({
    onNewMessage: (message: Message) => {
      const isActiveConversation = appendIncomingMessage(message)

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

  const handleSentMessage = useCallback(
    (newMessage: Message) => {
      appendSentMessage(newMessage)

      setConversations((prev) => {
        const updated = prev.map((conversation) =>
          conversation.id === newMessage.conversationId
            ? { ...conversation, lastMessage: newMessage, unreadCount: 0 }
            : conversation,
        )
        return sortConversationsByRecentActivity(updated)
      })
    },
    [appendSentMessage],
  )

  const {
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
  } = useMessageComposer({
    selectedConversationId: selectedConversation,
    onMessageSent: handleSentMessage,
    onTyping: sendTyping,
  })

  const handleConversationCreated = useCallback((conversation: Conversation) => {
    setConversations((prev) => [conversation, ...prev])
  }, [])

  useMessageRouteIntent({
    conversations,
    currentUserId: user?.id,
    loadingConversations,
    onConversationCreated: handleConversationCreated,
    onPrefillMessage: setPrefillMessage,
    onSelectConversation: setSelectedConversation,
  })

  const handleConversationDeleted = useCallback((conversationId: string) => {
    setConversations((prev) => prev.filter((conversation) => conversation.id !== conversationId))
    setSelectedConversation((current) => (current === conversationId ? null : current))
  }, [])

  const {
    closeDeleteDialog,
    confirmDeleteConversation,
    conversationDeleteId,
    deletingConversation,
    requestDeleteConversation,
  } = useConversationDelete({ onDeleteLocal: handleConversationDeleted })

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
                onBlurInput={blurMessageInput}
                onChangeInput={changeMessageInput}
                onClearFile={clearSelectedFile}
                onDeleteConversation={requestDeleteConversation}
                onDeleteMessage={deleteMessage}
                onEditMessage={editMessage}
                onFileSelect={setSelectedFile}
                onScrollThread={updateStickToBottomState}
                onSendMessage={sendMessage}
              />
            </div>
          </div>
        </div>
      </main>

      <ConversationDeleteDialog
        deleting={deletingConversation}
        open={!!conversationDeleteId}
        onOpenChange={closeDeleteDialog}
        onConfirm={confirmDeleteConversation}
      />
    </div>
  )
}

export default MessagesPage

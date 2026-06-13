'use client'

import { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import Header from '@/components/public/Header'
import { buildThreadMessages, getConversationPeer } from '@/lib/messageHelpers'
import { useAuthStore } from '@/stores/authStore'
import { useSocket } from '@/hooks/useSocket'
import type { Message } from '@/types/message'
import { ConversationDeleteDialog } from './_components/ConversationDeleteDialog'
import { ConversationList } from './_components/ConversationList'
import { MessageThreadPanel } from './_components/MessageThreadPanel'
import { useConversationDelete } from './_hooks/useConversationDelete'
import { useMessageComposer } from './_hooks/useMessageComposer'
import { useMessageConversations } from './_hooks/useMessageConversations'
import { useMessageLabels } from './_hooks/useMessageLabels'
import { useMessageRouteIntent } from './_hooks/useMessageRouteIntent'
import { useMessageThread } from './_hooks/useMessageThread'

const MessagesPage = () => {
  const { user } = useAuthStore()
  const [typingUser, setTypingUser] = useState<string | null>(null)
  const previousConversationRef = useRef<string | null>(null)

  const messageLabels = useMessageLabels()

  const {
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
  } = useMessageConversations()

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
    onConversationRead: markConversationRead,
    selectedConversationId,
  })

  const { joinConversation, leaveConversation, sendTyping, onlineUsers } = useSocket({
    onNewMessage: (message: Message) => {
      const isActiveConversation = appendIncomingMessage(message)
      applyMessageToConversation(message, { isActiveConversation })
    },
    onTyping: (data) => {
      if (data.conversationId === selectedConversationId && data.userId !== user?.id) {
        setTypingUser(data.isTyping ? data.userId : null)
      }
    },
  })

  useEffect(() => {
    if (previousConversationRef.current) {
      leaveConversation(previousConversationRef.current)
    }
    if (selectedConversationId) {
      const tryJoin = () => {
        joinConversation(selectedConversationId)
        setTimeout(() => {
          joinConversation(selectedConversationId)
        }, 500)
      }
      tryJoin()
    }
    previousConversationRef.current = selectedConversationId
  }, [selectedConversationId, joinConversation, leaveConversation])

  const handleSentMessage = useCallback(
    (newMessage: Message) => {
      appendSentMessage(newMessage)
      applyMessageToConversation(newMessage, { isActiveConversation: true })
    },
    [appendSentMessage, applyMessageToConversation],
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
    selectedConversationId,
    onMessageSent: handleSentMessage,
    onTyping: sendTyping,
  })

  useMessageRouteIntent({
    conversations,
    currentUserId: user?.id,
    loadingConversations,
    onConversationCreated: addConversation,
    onPrefillMessage: setPrefillMessage,
    onSelectConversation: selectConversation,
  })

  const {
    closeDeleteDialog,
    confirmDeleteConversation,
    conversationDeleteId,
    deletingConversation,
    requestDeleteConversation,
  } = useConversationDelete({ onDeleteLocal: removeConversation })

  const selectedConvInfo = selectedConversation
    ? getConversationPeer(selectedConversation, user?.id, messageLabels.unknown)
    : null

  const otherParticipantId = selectedConversation?.participants.find((p) => p.id !== user?.id)?.id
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
        selectedConversation,
      }),
    [messageLabels, messages, selectedConversation, user],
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
                selectedConversationId={selectedConversationId}
                onSearchQueryChange={setSearchQuery}
                onSelectConversation={selectConversation}
              />

              <MessageThreadPanel
                currentUserId={user?.id}
                deletingDisabled={deletingConversation}
                isOnline={isOnline}
                loadingMessages={loadingMessages}
                messageInput={messageInput}
                messages={formattedMessages}
                selectedConversationId={selectedConversationId}
                selectedConversationInfo={selectedConvInfo}
                selectedFile={selectedFile}
                sendingMessage={sendingMessage}
                threadContainerRef={threadContainerRef}
                typingUserId={typingUser}
                uploadingFile={uploadingFile}
                onBackToConversations={clearSelectedConversation}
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

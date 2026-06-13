'use client'

import Link from 'next/link'
import type { RefObject } from 'react'
import { useTranslations } from 'next-intl'
import { ChevronLeft, Loader2, MessageCircle, MoreVertical, Trash2 } from 'lucide-react'

import MessageThread, { type ThreadMessage } from '@/components/messages/MessageThread'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { resolveMediaUrl } from '@/lib/utils'

import { MessageComposer } from './MessageComposer'

interface ConversationPeerView {
  avatar?: string
  name: string
  username?: string
}

interface MessageThreadPanelProps {
  currentUserId?: string
  deletingDisabled?: boolean
  isOnline: boolean
  loadingMessages: boolean
  messageInput: string
  messages: ThreadMessage[]
  selectedConversationId: string | null
  selectedConversationInfo: ConversationPeerView | null
  selectedFile: File | null
  sendingMessage: boolean
  typingUserId: string | null
  uploadingFile: boolean
  onBackToConversations: () => void
  onBlurInput: () => void
  onChangeInput: (value: string) => void
  onClearFile: () => void
  onDeleteConversation: (conversationId: string) => void
  onDeleteMessage: (messageId: string) => Promise<void>
  onEditMessage: (messageId: string, newContent: string) => Promise<void>
  onFileSelect: (file: File | null) => void
  onScrollThread: () => void
  onSendMessage: () => void
  threadContainerRef: RefObject<HTMLDivElement | null>
}

function PeerIdentity({ isOnline, peer }: { isOnline: boolean; peer: ConversationPeerView }) {
  const t = useTranslations('MessagesPage')
  const avatarSrc = peer.avatar ? resolveMediaUrl(peer.avatar) : undefined

  const content = (
    <>
      <Avatar className="h-11 w-11 ring-2 ring-primary/20 shadow-md">
        <AvatarImage src={avatarSrc} alt={peer.name} />
        <AvatarFallback className="bg-linear-to-br from-primary to-primary/60 text-primary-foreground">
          {peer.name[0]?.toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <h3 className="font-bold text-lg truncate whitespace-nowrap">{peer.name}</h3>
        {isOnline ? (
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
            </span>
            <p className="text-xs text-green-600 font-medium">{t('activeNow')}</p>
          </div>
        ) : null}
      </div>
    </>
  )

  if (peer.username) {
    return (
      <Link
        href={`/profile/${peer.username}`}
        className="flex items-center gap-3 hover:opacity-80 transition-opacity"
      >
        {content}
      </Link>
    )
  }

  return <div className="flex items-center gap-3">{content}</div>
}

function EmptyThreadState() {
  const t = useTranslations('MessagesPage')

  return (
    <div className="flex-1 flex items-center justify-center text-muted-foreground bg-muted/5">
      <div className="text-center space-y-4 p-8">
        <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          <MessageCircle className="w-12 h-12 text-muted-foreground/50" />
        </div>
        <h3 className="text-xl font-semibold">{t('title')}</h3>
        <p className="max-w-xs mx-auto text-sm text-muted-foreground/80">
          {t('emptyThreadDescription')}
        </p>
      </div>
    </div>
  )
}

export function MessageThreadPanel({
  currentUserId,
  deletingDisabled,
  isOnline,
  loadingMessages,
  messageInput,
  messages,
  selectedConversationId,
  selectedConversationInfo,
  selectedFile,
  sendingMessage,
  threadContainerRef,
  typingUserId,
  uploadingFile,
  onBackToConversations,
  onBlurInput,
  onChangeInput,
  onClearFile,
  onDeleteConversation,
  onDeleteMessage,
  onEditMessage,
  onFileSelect,
  onScrollThread,
  onSendMessage,
}: MessageThreadPanelProps) {
  const t = useTranslations('MessagesPage')

  return (
    <div
      className={`${selectedConversationId ? 'flex' : 'hidden'} md:flex md:w-2/3 flex-col w-full`}
    >
      {selectedConversationId && selectedConversationInfo ? (
        <>
          <div className="p-5 border-b border-border/50 flex items-center justify-between backdrop-blur-sm bg-linear-to-r from-background to-muted/20 shadow-sm">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden -ml-2 h-9 w-9"
                onClick={onBackToConversations}
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
              <PeerIdentity isOnline={isOnline} peer={selectedConversationInfo} />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" disabled={deletingDisabled}>
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => onDeleteConversation(selectedConversationId)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>{t('deleteConversation')}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div
            ref={threadContainerRef}
            onScroll={onScrollThread}
            className="flex-1 overflow-y-auto overflow-x-hidden p-6 bg-linear-to-b from-transparent to-muted/5 scrollbar-thin"
          >
            {loadingMessages ? (
              <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">{t('loadingMessages')}</p>
                </div>
              </div>
            ) : (
              <MessageThread
                messages={messages}
                onDeleteMessage={onDeleteMessage}
                onEditMessage={onEditMessage}
                otherParticipantAvatar={
                  selectedConversationInfo.avatar
                    ? resolveMediaUrl(selectedConversationInfo.avatar)
                    : undefined
                }
              />
            )}
          </div>

          <MessageComposer
            isTyping={Boolean(typingUserId && typingUserId !== currentUserId)}
            messageInput={messageInput}
            selectedFile={selectedFile}
            sendingMessage={sendingMessage}
            uploadingFile={uploadingFile}
            onBlurInput={onBlurInput}
            onChangeInput={onChangeInput}
            onClearFile={onClearFile}
            onFileSelect={onFileSelect}
            onSendMessage={onSendMessage}
          />
        </>
      ) : (
        <EmptyThreadState />
      )}
    </div>
  )
}

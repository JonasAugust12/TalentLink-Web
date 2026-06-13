'use client'

import { useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { Loader2, Search } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { formatMessageTime, getConversationPeer, getMessagePreviewText } from '@/lib/messageHelpers'
import { resolveMediaUrl } from '@/lib/utils'
import type { Conversation } from '@/types/message'

interface ConversationListProps {
  conversations: Conversation[]
  currentUserId?: string
  loading: boolean
  searchQuery: string
  selectedConversationId: string | null
  onSearchQueryChange: (value: string) => void
  onSelectConversation: (conversationId: string) => void
}

export function ConversationList({
  conversations,
  currentUserId,
  loading,
  searchQuery,
  selectedConversationId,
  onSearchQueryChange,
  onSelectConversation,
}: ConversationListProps) {
  const t = useTranslations('MessagesPage')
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

  const filteredConversations = conversations.filter((conversation) => {
    const { name } = getConversationPeer(conversation, currentUserId, messageLabels.unknown)
    return name.toLowerCase().includes(searchQuery.toLowerCase())
  })

  return (
    <div
      className={`w-full md:w-1/3 border-r border-border/50 flex flex-col bg-linear-to-b from-muted/20 to-transparent ${selectedConversationId ? 'hidden md:flex' : 'flex'}`}
    >
      <div className="p-5 border-b border-border/50 backdrop-blur-sm bg-background/50">
        <h2 className="text-2xl font-bold mb-4 bg-linear-to-r from-primary to-primary/60 bg-clip-text text-transparent">
          {t('title')}
        </h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <Input
            placeholder={t('searchPlaceholder')}
            className="pl-10 bg-background/80 border-border/50 focus:border-primary/50 transition-all"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-muted-foreground">
            {t('noConversations')}
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredConversations.map((conversation) => {
              const { name, avatar } = getConversationPeer(
                conversation,
                currentUserId,
                messageLabels.unknown,
              )
              const unreadCount = conversation.unreadCount ?? 0
              const isUnread = unreadCount > 0
              const isActive = selectedConversationId === conversation.id
              const previewText = getMessagePreviewText(conversation, currentUserId, messageLabels)

              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => onSelectConversation(conversation.id)}
                  className={`block w-full p-4 text-left cursor-pointer transition-all duration-200 border-l-4 hover:scale-[1.01] ${
                    isActive
                      ? 'bg-primary/10 border-primary shadow-sm'
                      : isUnread
                        ? 'bg-muted/50 border-primary/60 hover:bg-muted/70 hover:border-primary'
                        : 'border-transparent hover:bg-accent/50 hover:shadow-sm'
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="relative">
                      <Avatar className="ring-2 ring-background shadow-md">
                        <AvatarImage
                          src={avatar ? resolveMediaUrl(avatar) : undefined}
                          alt={name}
                        />
                        <AvatarFallback className="bg-linear-to-br from-primary to-primary/60 text-primary-foreground">
                          {name[0]?.toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      {isUnread ? (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full border-2 border-background animate-pulse" />
                      ) : null}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h3
                          className={`truncate ${isUnread ? 'font-semibold text-foreground' : 'font-medium'}`}
                        >
                          {name}
                        </h3>
                        {conversation.lastMessage ? (
                          <span
                            className={`text-xs whitespace-nowrap ml-2 ${isUnread ? 'text-foreground' : 'text-muted-foreground'}`}
                          >
                            {formatMessageTime(conversation.lastMessage.createdAt, messageLabels)}
                          </span>
                        ) : null}
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <p
                          className={`text-sm truncate ${isUnread ? 'text-foreground font-medium' : 'text-muted-foreground'}`}
                        >
                          {previewText}
                        </p>
                        {isUnread ? (
                          <span className="ml-auto bg-linear-to-r from-primary to-primary/80 text-primary-foreground text-xs font-bold px-2.5 py-1 rounded-full shadow-lg animate-pulse min-w-[24px] text-center">
                            {unreadCount}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

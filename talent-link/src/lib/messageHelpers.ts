import { resolveMediaUrl } from '@/lib/utils'
import type { Conversation, Message } from '@/types/message'
import type { ThreadMessage } from '@/components/messages/MessageThread'

type AttachmentType = 'image' | 'video' | 'audio' | 'file'

interface MessageLabels {
  attachment: string
  audio: string
  daysAgo: (count: number) => string
  hoursAgo: (count: number) => string
  jobApplication: string
  justNow: string
  minutesAgo: (count: number) => string
  noMessages: string
  photo: string
  unknown: string
  user: string
  video: string
  you: string
}

interface ConversationPeer {
  avatar?: string
  name: string
  username?: string
}

interface ThreadMessageOptions {
  currentUserAvatarUrl?: string
  currentUserDisplayName?: string
  currentUserId?: string
  currentUsername?: string
  labels: MessageLabels
  messages: Message[]
  now?: Date
  selectedConversation?: Conversation
}

const JOB_REFERENCE_PATTERN = /^:::JOB_REF:(\{.*\}):::\n([\s\S]*)$/
const DEFAULT_SCROLL_THRESHOLD = 100

interface MessageScrollState {
  clientHeight: number
  scrollHeight: number
  scrollTop: number
}

export function sortMessagesByCreatedAt(items: Message[]): Message[] {
  return [...items].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )
}

export function sortConversationsByRecentActivity(items: Conversation[]): Conversation[] {
  return [...items].sort((a, b) => {
    const dateA = a.lastMessage
      ? new Date(a.lastMessage.createdAt).getTime()
      : new Date(a.updatedAt).getTime()
    const dateB = b.lastMessage
      ? new Date(b.lastMessage.createdAt).getTime()
      : new Date(b.updatedAt).getTime()

    return dateB - dateA
  })
}

export function isMessageViewportNearBottom(
  { clientHeight, scrollHeight, scrollTop }: MessageScrollState,
  threshold = DEFAULT_SCROLL_THRESHOLD,
): boolean {
  return scrollHeight - scrollTop - clientHeight <= threshold
}

export function shouldAutoScrollForMessage({
  isOwnMessage,
  wasNearBottom,
}: {
  isOwnMessage: boolean
  wasNearBottom: boolean
}): boolean {
  return isOwnMessage || wasNearBottom
}

export function getConversationPeer(
  conversation: Conversation,
  currentUserId: string | undefined,
  unknownLabel: string,
): ConversationPeer {
  if (conversation.isGroup) {
    return {
      avatar: undefined,
      name: conversation.name || 'Group',
      username: undefined,
    }
  }

  const other = conversation.participants.find((participant) => participant.id !== currentUserId)

  return {
    avatar: other?.avatarUrl || undefined,
    name: other?.displayName || other?.username || unknownLabel,
    username: other?.username,
  }
}

export function findDirectConversationByParticipant(
  conversations: Conversation[],
  participantId: string,
): Conversation | undefined {
  return conversations.find(
    (conversation) =>
      !conversation.isGroup &&
      conversation.participants.some(
        (participant) => participant.id === participantId || participant.odUserId === participantId,
      ),
  )
}

export function formatMessageTime(
  dateString: string,
  labels: Pick<MessageLabels, 'daysAgo' | 'hoursAgo' | 'justNow' | 'minutesAgo'>,
  now: Date = new Date(),
): string {
  const date = new Date(dateString)
  const timestamp = date.getTime()

  if (Number.isNaN(timestamp)) {
    return ''
  }

  const diffMs = Math.max(0, now.getTime() - timestamp)
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return labels.justNow
  if (diffMins < 60) return labels.minutesAgo(diffMins)
  if (diffHours < 24) return labels.hoursAgo(diffHours)
  if (diffDays < 7) return labels.daysAgo(diffDays)

  return date.toLocaleDateString('en-US')
}

export function getAttachmentTypeFromMimeType(mimeType: string): AttachmentType {
  if (mimeType.startsWith('image/')) return 'image'
  if (mimeType.startsWith('video/')) return 'video'
  if (mimeType.startsWith('audio/')) return 'audio'
  return 'file'
}

export function getMessagePreviewText(
  conversation: Conversation,
  currentUserId: string | undefined,
  labels: Pick<
    MessageLabels,
    'attachment' | 'audio' | 'jobApplication' | 'noMessages' | 'photo' | 'user' | 'video' | 'you'
  >,
): string {
  if (!conversation.lastMessage) return labels.noMessages

  const lastMessage = conversation.lastMessage
  const isOwn = lastMessage.senderId === currentUserId
  const sender = conversation.participants.find(
    (participant) => participant.id === lastMessage.senderId,
  )
  const senderName = isOwn ? labels.you : sender?.displayName || sender?.username || labels.user

  if (lastMessage.attachmentUrl || lastMessage.attachmentType) {
    const attachmentLabel =
      lastMessage.attachmentType === 'image'
        ? labels.photo
        : lastMessage.attachmentType === 'video'
          ? labels.video
          : lastMessage.attachmentType === 'audio'
            ? labels.audio
            : labels.attachment

    return `${senderName}: ${attachmentLabel}`
  }

  const content = lastMessage.content?.trim()

  if (content) {
    if (JOB_REFERENCE_PATTERN.test(content)) {
      return `${senderName}: ${labels.jobApplication}`
    }

    return content.length > 50 ? `${content.substring(0, 50)}...` : content
  }

  return `${senderName}: ${labels.attachment}`
}

export function buildThreadMessages({
  currentUserAvatarUrl,
  currentUserDisplayName,
  currentUserId,
  currentUsername,
  labels,
  messages,
  now,
  selectedConversation,
}: ThreadMessageOptions): ThreadMessage[] {
  const participantNameMap: Record<string, string> = {}
  const participantAvatarMap: Record<string, string | undefined> = {}

  selectedConversation?.participants.forEach((participant) => {
    participantNameMap[participant.id] =
      participant.displayName || participant.username || labels.user
    participantAvatarMap[participant.id] = participant.avatarUrl || undefined
  })

  if (currentUserId) {
    participantNameMap[currentUserId] = currentUserDisplayName || currentUsername || labels.you
    participantAvatarMap[currentUserId] = currentUserAvatarUrl
      ? resolveMediaUrl(currentUserAvatarUrl)
      : undefined
  }

  return messages.map((message) => ({
    id: message.id,
    senderId: message.senderId,
    senderName:
      message.senderName ||
      participantNameMap[message.senderId] ||
      (message.senderId === currentUserId ? labels.you : labels.user),
    content: message.content,
    timestamp: formatMessageTime(message.createdAt, labels, now),
    isOwn: message.senderId === currentUserId,
    isRead: message.isRead,
    avatarUrl: participantAvatarMap[message.senderId],
    attachmentUrl: message.attachmentUrl ? resolveMediaUrl(message.attachmentUrl) : undefined,
    attachmentType: message.attachmentType,
    attachmentName: message.attachmentUrl?.split('/').pop(),
  }))
}

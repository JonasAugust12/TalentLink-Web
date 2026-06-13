import { describe, expect, it } from 'vitest'

import {
  buildThreadMessages,
  findDirectConversationByParticipant,
  formatMessageTime,
  getAttachmentTypeFromMimeType,
  getConversationPeer,
  getMessagePreviewText,
  isMessageViewportNearBottom,
  shouldAutoScrollForMessage,
  sortConversationsByRecentActivity,
  sortMessagesByCreatedAt,
} from './messageHelpers'
import type { Conversation, Message } from '@/types/message'

const labels = {
  attachment: 'Attachment',
  audio: 'Audio',
  daysAgo: (count: number) => `${count} days ago`,
  hoursAgo: (count: number) => `${count} hours ago`,
  jobApplication: 'Job Application',
  justNow: 'Just now',
  minutesAgo: (count: number) => `${count} minutes ago`,
  noMessages: 'No messages yet',
  photo: 'Photo',
  unknown: 'Unknown',
  user: 'User',
  video: 'Video',
  you: 'You',
}

const messages: Message[] = [
  {
    id: 'message-2',
    conversationId: 'conversation-1',
    senderId: 'other-user',
    content: 'Second',
    isRead: false,
    createdAt: '2026-06-10T10:05:00.000Z',
    updatedAt: '2026-06-10T10:05:00.000Z',
  },
  {
    id: 'message-1',
    conversationId: 'conversation-1',
    senderId: 'current-user',
    content: 'First',
    isRead: true,
    createdAt: '2026-06-10T10:00:00.000Z',
    updatedAt: '2026-06-10T10:00:00.000Z',
  },
]

const conversations: Conversation[] = [
  {
    id: 'older-conversation',
    isGroup: false,
    createdAt: '2026-06-09T10:00:00.000Z',
    updatedAt: '2026-06-09T10:00:00.000Z',
    participants: [
      { id: 'current-user', username: 'me', displayName: 'Me' },
      { id: 'other-user', odUserId: 'external-other', username: 'artist', displayName: 'Artist' },
    ],
    lastMessage: messages[1],
  },
  {
    id: 'newer-conversation',
    isGroup: false,
    createdAt: '2026-06-10T12:00:00.000Z',
    updatedAt: '2026-06-10T12:00:00.000Z',
    participants: [
      { id: 'current-user', username: 'me', displayName: 'Me' },
      { id: 'venue-user', username: 'venue', displayName: 'Venue' },
    ],
  },
]

describe('message helpers', () => {
  it('sorts messages from oldest to newest', () => {
    expect(sortMessagesByCreatedAt(messages).map((message) => message.id)).toEqual([
      'message-1',
      'message-2',
    ])
  })

  it('sorts conversations by last activity newest first', () => {
    expect(
      sortConversationsByRecentActivity(conversations).map((conversation) => conversation.id),
    ).toEqual(['newer-conversation', 'older-conversation'])
  })

  it('returns the other participant for direct conversations', () => {
    expect(getConversationPeer(conversations[0], 'current-user', 'Unknown')).toEqual({
      avatar: undefined,
      name: 'Artist',
      username: 'artist',
    })
  })

  it('finds a direct conversation by participant id or legacy odUserId', () => {
    expect(findDirectConversationByParticipant(conversations, 'external-other')?.id).toBe(
      'older-conversation',
    )
  })

  it('formats relative message time', () => {
    expect(
      formatMessageTime('2026-06-10T10:00:00.000Z', labels, new Date('2026-06-10T10:03:00.000Z')),
    ).toBe('3 minutes ago')
  })

  it('detects attachment type from file mime type', () => {
    expect(getAttachmentTypeFromMimeType('image/png')).toBe('image')
    expect(getAttachmentTypeFromMimeType('video/mp4')).toBe('video')
    expect(getAttachmentTypeFromMimeType('audio/mpeg')).toBe('audio')
    expect(getAttachmentTypeFromMimeType('application/pdf')).toBe('file')
  })

  it('detects whether the message viewport is near the bottom', () => {
    expect(
      isMessageViewportNearBottom({
        clientHeight: 400,
        scrollHeight: 1000,
        scrollTop: 520,
      }),
    ).toBe(true)

    expect(
      isMessageViewportNearBottom({
        clientHeight: 400,
        scrollHeight: 1000,
        scrollTop: 300,
      }),
    ).toBe(false)
  })

  it('auto-scrolls own messages and incoming messages only when already near bottom', () => {
    expect(shouldAutoScrollForMessage({ isOwnMessage: true, wasNearBottom: false })).toBe(true)
    expect(shouldAutoScrollForMessage({ isOwnMessage: false, wasNearBottom: true })).toBe(true)
    expect(shouldAutoScrollForMessage({ isOwnMessage: false, wasNearBottom: false })).toBe(false)
  })

  it('builds preview text for attachments and job references', () => {
    const attachmentConversation: Conversation = {
      ...conversations[0],
      lastMessage: {
        ...messages[0],
        attachmentType: 'image',
        attachmentUrl: '/media/image.png',
      },
    }

    expect(getMessagePreviewText(attachmentConversation, 'current-user', labels)).toBe(
      'Artist: Photo',
    )

    const jobConversation: Conversation = {
      ...conversations[0],
      lastMessage: {
        ...messages[0],
        content: ':::JOB_REF:{"id":"job-1"}:::\nI am interested',
      },
    }

    expect(getMessagePreviewText(jobConversation, 'current-user', labels)).toBe(
      'Artist: Job Application',
    )
  })

  it('maps API messages into thread messages', () => {
    const result = buildThreadMessages({
      currentUserAvatarUrl: '/avatar.jpg',
      currentUserDisplayName: 'Current User',
      currentUserId: 'current-user',
      currentUsername: 'current',
      labels,
      messages: sortMessagesByCreatedAt(messages),
      now: new Date('2026-06-10T10:10:00.000Z'),
      selectedConversation: conversations[0],
    })

    expect(result[0]).toMatchObject({
      id: 'message-1',
      isOwn: true,
      senderName: 'Current User',
      timestamp: '10 minutes ago',
    })
    expect(result[1]).toMatchObject({
      id: 'message-2',
      isOwn: false,
      senderName: 'Artist',
      timestamp: '5 minutes ago',
    })
  })
})

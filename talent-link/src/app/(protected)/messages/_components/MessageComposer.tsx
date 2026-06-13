'use client'

import { useId } from 'react'
import { useTranslations } from 'next-intl'
import {
  FileText,
  Film,
  Image as ImageIcon,
  Loader2,
  Music,
  Paperclip,
  Send,
  X,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getAttachmentTypeFromMimeType } from '@/lib/messageHelpers'

interface MessageComposerProps {
  isTyping: boolean
  messageInput: string
  selectedFile: File | null
  sendingMessage: boolean
  uploadingFile: boolean
  onBlurInput: () => void
  onChangeInput: (value: string) => void
  onClearFile: () => void
  onFileSelect: (file: File | null) => void
  onSendMessage: () => void
}

function FileIcon({ file }: { file: File }) {
  const type = getAttachmentTypeFromMimeType(file.type)

  if (type === 'image') return <ImageIcon className="w-4 h-4" />
  if (type === 'video') return <Film className="w-4 h-4" />
  if (type === 'audio') return <Music className="w-4 h-4" />

  return <FileText className="w-4 h-4" />
}

export function MessageComposer({
  isTyping,
  messageInput,
  selectedFile,
  sendingMessage,
  uploadingFile,
  onBlurInput,
  onChangeInput,
  onClearFile,
  onFileSelect,
  onSendMessage,
}: MessageComposerProps) {
  const t = useTranslations('MessagesPage')
  const fileInputId = useId()
  const isSendDisabled = (!messageInput.trim() && !selectedFile) || sendingMessage || uploadingFile

  return (
    <div className="p-4 border-t border-border/50 bg-background/50 backdrop-blur-sm">
      {selectedFile ? (
        <div className="mb-2 p-2 bg-muted rounded-lg flex items-center justify-between animate-in slide-in-from-bottom-2">
          <div className="flex items-center gap-2 min-w-0">
            <FileIcon file={selectedFile} />
            <span className="text-sm truncate max-w-[200px]">{selectedFile.name}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 hover:bg-background/80"
            onClick={onClearFile}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      ) : null}

      {isTyping ? (
        <div className="mb-2 px-2">
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <span className="animate-bounce">●</span>
            <span className="animate-bounce delay-100">●</span>
            <span className="animate-bounce delay-200">●</span>
            <span className="ml-1">{t('typing')}</span>
          </p>
        </div>
      ) : null}

      <div className="flex gap-2">
        <input
          type="file"
          id={fileInputId}
          className="hidden"
          onChange={(event) => onFileSelect(event.target.files?.[0] ?? null)}
        />
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
          onClick={() => document.getElementById(fileInputId)?.click()}
          disabled={sendingMessage || uploadingFile}
        >
          <Paperclip className="w-5 h-5" />
        </Button>
        <Input
          placeholder={t('typePlaceholder')}
          value={messageInput}
          onChange={(event) => onChangeInput(event.target.value)}
          onBlur={onBlurInput}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              onSendMessage()
            }
          }}
          className="flex-1 bg-background/50 focus:bg-background transition-all"
          disabled={uploadingFile}
        />
        <Button
          onClick={onSendMessage}
          disabled={isSendDisabled}
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-primary/20 transition-all duration-300"
        >
          {sendingMessage || uploadingFile ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>
    </div>
  )
}

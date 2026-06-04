'use client'

import type { ReactNode } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import Image from '@tiptap/extension-image'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Edit3, Eye } from 'lucide-react'
import { toast } from 'sonner'

import { prepareBlogContent } from '@/lib/blogContent'
import { cn } from '@/lib/utils'

import {
  BlogLinkDialog,
  BlogMediaDialog,
  type BlogEditorMediaPayload,
} from './BlogRichEditorDialogs'
import { BlogRichEditorToolbar } from './BlogRichEditorToolbar'

interface BlogRichEditorProps {
  contentHtml: string
  onChange: (html: string) => void
  title?: string
  onUploadMedia?: (
    file: File,
    options?: { alt_text?: string; caption?: string },
  ) => Promise<string>
}

type EditorMode = 'write' | 'preview'

export function BlogRichEditor({
  contentHtml,
  onChange,
  title,
  onUploadMedia,
}: BlogRichEditorProps) {
  const latestHtmlRef = useRef(contentHtml)
  const [mode, setMode] = useState<EditorMode>('write')
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const [mediaOpen, setMediaOpen] = useState(false)
  const [uploadingMedia, setUploadingMedia] = useState(false)

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
        link: false,
      }),
      Link.configure({
        autolink: true,
        linkOnPaste: true,
        openOnClick: false,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
      Image.configure({
        allowBase64: false,
        HTMLAttributes: {
          class: 'blog-inline-image',
          loading: 'lazy',
        },
      }),
      Placeholder.configure({
        placeholder: 'Start with an intro paragraph. Use H2/H3 for sections.',
      }),
    ],
    content: contentHtml || '<p></p>',
    editorProps: {
      attributes: {
        class:
          'blog-prose blog-rich-editor-surface min-h-[520px] px-5 py-5 text-[#1E1E1E] focus:outline-none md:px-6 md:py-6',
      },
    },
    onUpdate: ({ editor: activeEditor }) => {
      const html = activeEditor.getHTML()
      latestHtmlRef.current = html
      onChange(html)
    },
  })

  useEffect(() => {
    if (!editor) return
    if (contentHtml === latestHtmlRef.current || contentHtml === editor.getHTML()) return

    latestHtmlRef.current = contentHtml
    editor.commands.setContent(contentHtml || '<p></p>', { emitUpdate: false })
  }, [contentHtml, editor])

  const previewHtml = useMemo(() => {
    return prepareBlogContent(contentHtml, {
      title,
    }).html
  }, [contentHtml, title])

  const openLinkDialog = () => {
    if (!editor) return
    setLinkUrl((editor.getAttributes('link').href as string | undefined) || '')
    setLinkOpen(true)
  }

  const applyLink = (rawUrl: string) => {
    if (!editor) return
    const href = normalizeLinkUrl(rawUrl)
    if (!href) {
      toast.error('Enter a valid link URL.')
      return
    }

    const selection = editor.state.selection
    if (selection.empty) {
      editor
        .chain()
        .focus()
        .insertContent({
          type: 'text',
          text: href,
          marks: [{ type: 'link', attrs: { href, rel: 'noopener noreferrer', target: '_blank' } }],
        })
        .run()
    } else {
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
    }
    setLinkOpen(false)
  }

  const removeLink = () => {
    if (!editor) return
    editor.chain().focus().unsetLink().run()
    setLinkOpen(false)
  }

  const insertMedia = async (payload: BlogEditorMediaPayload) => {
    if (!editor) return

    let src = normalizeImageUrl(payload.url || '')
    if (payload.file) {
      if (!onUploadMedia) return
      setUploadingMedia(true)
      try {
        src = await onUploadMedia(payload.file, {
          alt_text: payload.altText?.trim() || undefined,
          caption: payload.caption?.trim() || undefined,
        })
      } catch (error) {
        console.error(error)
        toast.error('Unable to upload media.')
        return
      } finally {
        setUploadingMedia(false)
      }
    }

    if (!src) {
      toast.error('Enter a valid image or GIF URL.')
      return
    }

    editor
      .chain()
      .focus()
      .insertContent([
        {
          type: 'image',
          attrs: {
            src,
            alt: payload.altText?.trim() || '',
            title: payload.caption?.trim() || payload.altText?.trim() || '',
          },
        },
        ...(payload.caption?.trim()
          ? [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: payload.caption.trim(),
                    marks: [{ type: 'italic' }],
                  },
                ],
              },
            ]
          : [{ type: 'paragraph' }]),
      ])
      .run()

    setMediaOpen(false)
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#E7E7E7] bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-[#E7E7E7] bg-white px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
            Article body
          </p>
          <p className="text-sm text-[#64748B]">
            Body headings start at H2. The article title is the page H1.
          </p>
        </div>

        <div className="inline-flex w-fit rounded-full bg-[#F1F5F9] p-1">
          <ModeButton active={mode === 'write'} onClick={() => setMode('write')}>
            <Edit3 className="h-4 w-4" />
            Write
          </ModeButton>
          <ModeButton active={mode === 'preview'} onClick={() => setMode('preview')}>
            <Eye className="h-4 w-4" />
            Preview
          </ModeButton>
        </div>
      </div>

      <div className={cn(mode === 'write' ? 'block' : 'hidden')}>
        <BlogRichEditorToolbar
          editor={editor}
          onOpenLink={openLinkDialog}
          onOpenMedia={() => setMediaOpen(true)}
        />
        <EditorContent editor={editor} />
      </div>

      {mode === 'preview' ? (
        <div className="min-h-[520px] px-5 py-6 md:px-6">
          {previewHtml ? (
            <div
              className="blog-prose blog-article-content"
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          ) : (
            <div className="flex min-h-[420px] items-center justify-center rounded-xl border border-dashed border-[#D8D8D8] text-sm text-[#64748B]">
              Start writing to preview the article.
            </div>
          )}
        </div>
      ) : null}

      <BlogLinkDialog
        open={linkOpen}
        initialUrl={linkUrl}
        onOpenChange={setLinkOpen}
        onSubmit={applyLink}
        onRemove={removeLink}
      />
      <BlogMediaDialog
        open={mediaOpen}
        uploadAvailable={Boolean(onUploadMedia)}
        uploading={uploadingMedia}
        onOpenChange={setMediaOpen}
        onSubmit={insertMedia}
      />
    </section>
  )
}

function ModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-[#64748B] transition',
        active && 'bg-white text-[#6E2CF4] shadow-sm',
      )}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

function normalizeLinkUrl(value: string) {
  const trimmed = value.trim()
  if (!trimmed || /^javascript:/i.test(trimmed)) return ''
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return ''
  return `https://${trimmed}`
}

function normalizeImageUrl(value: string) {
  const trimmed = value.trim()
  if (!trimmed || /^javascript:/i.test(trimmed)) return ''
  if (trimmed.startsWith('/')) return trimmed
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (/^\/\//.test(trimmed)) return `https:${trimmed}`
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return ''
  return `https://${trimmed}`
}

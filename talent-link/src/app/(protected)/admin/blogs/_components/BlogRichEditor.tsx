'use client'

import type { ReactNode } from 'react'
import { useRef } from 'react'
import { Bold, Heading2, Heading3, Italic, Link2, Quote } from 'lucide-react'

interface BlogRichEditorProps {
  contentHtml: string
  onChange: (html: string) => void
}

export function BlogRichEditor({ contentHtml, onChange }: BlogRichEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)

  const exec = (command: string, value?: string) => {
    if (!editorRef.current) return
    editorRef.current.focus()
    document.execCommand(command, false, value)
    onChange(editorRef.current.innerHTML)
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E7E7E7] bg-white">
      <div className="flex items-center gap-1 border-b border-[#E7E7E7] bg-[#F8F9FA] px-3 py-2">
        <ToolbarButton label="Bold" onClick={() => exec('bold')}>
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton label="Italic" onClick={() => exec('italic')}>
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton label="Heading 2" onClick={() => exec('formatBlock', 'h2')}>
          <Heading2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton label="Heading 3" onClick={() => exec('formatBlock', 'h3')}>
          <Heading3 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton label="Quote" onClick={() => exec('formatBlock', 'blockquote')}>
          <Quote className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          label="Link"
          onClick={() => exec('createLink', window.prompt('Enter URL') || '')}
        >
          <Link2 className="h-4 w-4" />
        </ToolbarButton>
      </div>

      <div className="relative">
        {!contentHtml.replace(/<[^>]*>/g, '').trim() && (
          <p className="pointer-events-none absolute left-4 top-4 text-base text-[#c8c8c8]">
            Start typing your story...
          </p>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(event) => onChange((event.currentTarget as HTMLDivElement).innerHTML)}
          className="min-h-[420px] px-4 py-4 text-base leading-8 text-[#1E1E1E] focus:outline-none"
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />
      </div>
    </div>
  )
}

function ToolbarButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="rounded-md p-2 hover:bg-white"
      onClick={onClick}
    >
      {children}
    </button>
  )
}

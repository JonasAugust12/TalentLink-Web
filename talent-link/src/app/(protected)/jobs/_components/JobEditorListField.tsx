'use client'

import type { KeyboardEvent } from 'react'
import { X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface JobEditorListFieldProps {
  addLabel: string
  disabled?: boolean
  draft: string
  items: string[]
  label: string
  onAdd: () => void
  onDraftChange: (value: string) => void
  onRemove: (index: number) => void
  placeholder: string
  removeLabel: string
}

export function JobEditorListField({
  addLabel,
  disabled = false,
  draft,
  items,
  label,
  onAdd,
  onDraftChange,
  onRemove,
  placeholder,
  removeLabel,
}: JobEditorListFieldProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    onAdd()
  }

  return (
    <div className="space-y-4">
      <Label>{label}</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={draft}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button
          type="button"
          variant="outline"
          disabled={disabled || !draft.trim()}
          onClick={onAdd}
        >
          {addLabel}
        </Button>
      </div>

      {items.length > 0 && (
        <div className="space-y-2">
          {items.map((item, index) => (
            <div
              key={`${item}-${index}`}
              className="flex items-start gap-2 rounded-md bg-muted/70 p-3"
            >
              <span className="text-primary" aria-hidden="true">
                •
              </span>
              <span className="flex-1 text-sm">{item}</span>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-6 w-6"
                disabled={disabled}
                aria-label={`${removeLabel}: ${item}`}
                onClick={() => onRemove(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

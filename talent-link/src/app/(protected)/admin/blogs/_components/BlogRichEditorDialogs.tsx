'use client'

import { useRef, useState } from 'react'
import { ImagePlus, Loader2, Link2, Upload } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export interface BlogEditorMediaPayload {
  url?: string
  file?: File
  altText?: string
  caption?: string
}

interface BlogLinkDialogProps {
  open: boolean
  initialUrl: string
  onOpenChange: (open: boolean) => void
  onSubmit: (url: string) => void
  onRemove: () => void
}

interface BlogMediaDialogProps {
  open: boolean
  uploadAvailable: boolean
  uploading: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (payload: BlogEditorMediaPayload) => Promise<void> | void
}

export function BlogLinkDialog({
  open,
  initialUrl,
  onOpenChange,
  onSubmit,
  onRemove,
}: BlogLinkDialogProps) {
  const urlInputRef = useRef<HTMLInputElement>(null)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Insert link</DialogTitle>
          <DialogDescription>Add a destination for the selected text.</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="blog-editor-link-url">URL</Label>
          <Input
            ref={urlInputRef}
            key={initialUrl}
            id="blog-editor-link-url"
            defaultValue={initialUrl}
            placeholder="https://example.com"
            autoFocus
          />
        </div>

        <DialogFooter>
          {initialUrl ? (
            <Button type="button" variant="outline" onClick={onRemove}>
              Remove link
            </Button>
          ) : null}
          <Button
            type="button"
            className="bg-[#7D3BED] hover:bg-[#6c30d6]"
            onClick={() => onSubmit(urlInputRef.current?.value || '')}
          >
            <Link2 className="mr-2 h-4 w-4" />
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function BlogMediaDialog({
  open,
  uploadAvailable,
  uploading,
  onOpenChange,
  onSubmit,
}: BlogMediaDialogProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const urlInputRef = useRef<HTMLInputElement>(null)
  const altInputRef = useRef<HTMLInputElement>(null)
  const captionInputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)

  const resetFields = () => {
    setFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    if (urlInputRef.current) urlInputRef.current.value = ''
    if (altInputRef.current) altInputRef.current.value = ''
    if (captionInputRef.current) captionInputRef.current.value = ''
  }

  const handleSubmit = async (payload: BlogEditorMediaPayload) => {
    await onSubmit(payload)
    resetFields()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) resetFields()
        onOpenChange(nextOpen)
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Insert image or GIF</DialogTitle>
          <DialogDescription>Use a public media URL or upload a file.</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="blog-editor-media-url">Image or GIF URL</Label>
            <Input
              ref={urlInputRef}
              id="blog-editor-media-url"
              placeholder="https://example.com/image.gif"
            />
          </div>

          {uploadAvailable ? (
            <div className="space-y-2">
              <Label htmlFor="blog-editor-media-file">Upload file</Label>
              <Input
                ref={fileInputRef}
                id="blog-editor-media-file"
                type="file"
                accept="image/*,.gif"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
              />
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="blog-editor-media-alt">Alt text</Label>
              <Input
                ref={altInputRef}
                id="blog-editor-media-alt"
                placeholder="Producer editing a track"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="blog-editor-media-caption">Caption</Label>
              <Input
                ref={captionInputRef}
                id="blog-editor-media-caption"
                placeholder="Optional caption"
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={uploading}
            onClick={() =>
              handleSubmit({
                url: urlInputRef.current?.value || '',
                altText: altInputRef.current?.value || '',
                caption: captionInputRef.current?.value || '',
              })
            }
          >
            <ImagePlus className="mr-2 h-4 w-4" />
            Insert URL
          </Button>
          {uploadAvailable ? (
            <Button
              type="button"
              className="bg-[#7D3BED] hover:bg-[#6c30d6]"
              disabled={!file || uploading}
              onClick={() => {
                if (!file) return
                void handleSubmit({
                  file,
                  altText: altInputRef.current?.value || '',
                  caption: captionInputRef.current?.value || '',
                })
              }}
            >
              {uploading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Upload className="mr-2 h-4 w-4" />
              )}
              Upload and insert
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

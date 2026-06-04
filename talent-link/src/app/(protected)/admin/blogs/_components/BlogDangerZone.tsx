'use client'

import { useState } from 'react'
import { Loader2, Trash2 } from 'lucide-react'

import { ConfirmDialog } from '@/components/admin/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function BlogDangerZone({
  deleting,
  onDelete,
}: {
  deleting: boolean
  onDelete: () => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <Card className="rounded-2xl border-destructive/30 bg-destructive/5">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs tracking-wide uppercase text-destructive">
          Danger Zone
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Permanently delete this post and remove it from the blog index.
        </p>
        <Button
          type="button"
          variant="outline"
          disabled={deleting}
          onClick={() => setOpen(true)}
          className="w-full border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          {deleting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="mr-2 h-4 w-4" />
          )}
          Delete post
        </Button>
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          title="Delete blog post?"
          description="This action permanently deletes the post. It cannot be undone."
          confirmText="Delete post"
          variant="destructive"
          onConfirm={() => {
            setOpen(false)
            onDelete()
          }}
        />
      </CardContent>
    </Card>
  )
}

'use client'

import { Loader2, Save } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatBlogStatusLabel } from './blogAdminShared'

interface BlogStatusPanelProps {
  status: string
  visibility: string
  topicId: string
  canSave: boolean
  saving: boolean
  onVisibilityChange: (value: string) => void
  onTopicIdChange: (value: string) => void
  onSave: () => void
}

export function BlogStatusPanel({
  status,
  visibility,
  topicId,
  canSave,
  saving,
  onVisibilityChange,
  onTopicIdChange,
  onSave,
}: BlogStatusPanelProps) {
  const normalizedStatus = status.toLowerCase()
  const isPublished = normalizedStatus === 'published'
  const saveLabel =
    normalizedStatus === 'draft' ? 'Save draft' : isPublished ? 'Update live post' : 'Save changes'
  const saveHelp = isPublished
    ? 'Saving updates the published article immediately.'
    : 'Changes remain unpublished until you publish the post.'
  const visibilityHelp =
    visibility === 'private'
      ? 'Private posts are only visible to authorized admins/editors.'
      : visibility === 'unlisted'
        ? 'Unlisted posts are accessible by direct URL but should stay out of public lists and discovery.'
        : 'Public posts can appear in blog lists, discovery, search, and SEO surfaces.'
  const saveButtonClass = isPublished
    ? 'w-full rounded-xl bg-[#7D3BED] text-white hover:bg-[#6c30d6]'
    : 'w-full rounded-xl bg-[#e9e9e9] text-[#1E1E1E] hover:bg-[#dedede]'

  return (
    <Card className="bg-[#F8F9FA] border-[#E7E7E7] rounded-2xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs tracking-wide uppercase text-[#64748B]">
          Status & Visibility
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
          <span className="text-sm text-[#1E1E1E]">Current state</span>
          <Badge className="bg-[#f2e9ff] text-[#7D3BED]">{formatBlogStatusLabel(status)}</Badge>
        </div>
        <p className="text-xs leading-5 text-[#64748B]">{saveHelp}</p>
        <div className="space-y-1">
          <Label htmlFor="visibility" className="text-xs text-[#64748B]">
            Visibility
          </Label>
          <Select value={visibility} onValueChange={onVisibilityChange}>
            <SelectTrigger id="visibility" className="bg-white border-[#E7E7E7]">
              <SelectValue placeholder="Select visibility" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="public">Public</SelectItem>
              <SelectItem value="unlisted">Unlisted</SelectItem>
              <SelectItem value="private">Private</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs leading-5 text-[#64748B]">{visibilityHelp}</p>
        </div>
        <div className="space-y-1">
          <Label htmlFor="topicId" className="text-xs text-[#64748B]">
            Topic
          </Label>
          <Input
            id="topicId"
            value={topicId}
            onChange={(event) => onTopicIdChange(event.target.value)}
            className="bg-white border-[#E7E7E7]"
            placeholder="music-business"
          />
        </div>
        <Button onClick={onSave} disabled={!canSave || saving} className={saveButtonClass}>
          {saving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          {saveLabel}
        </Button>
      </CardContent>
    </Card>
  )
}

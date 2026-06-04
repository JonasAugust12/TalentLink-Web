'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'

export function BlogTagsPanel({
  tagsInput,
  onTagsInputChange,
}: {
  tagsInput: string
  onTagsInputChange: (value: string) => void
}) {
  const tags = tagsInput
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

  return (
    <Card className="bg-[#F8F9FA] border-[#E7E7E7] rounded-2xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs tracking-wide uppercase text-[#64748B]">Tags</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Input
          id="tagsInput"
          value={tagsInput}
          onChange={(event) => onTagsInputChange(event.target.value)}
          className="bg-white border-[#E7E7E7]"
          placeholder="music business, freelancing"
        />
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span key={tag} className="rounded-full bg-[#efe7ff] px-3 py-1 text-xs text-[#7D3BED]">
              {tag}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

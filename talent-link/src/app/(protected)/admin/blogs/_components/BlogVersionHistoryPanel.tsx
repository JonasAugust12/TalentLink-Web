'use client'

import type { BlogVersion } from '@/types/blog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

function parseVersionTime(value?: string) {
  if (!value) return 0
  const normalized = value.replace(/\.(\d{3})\d+Z$/, '.$1Z')
  const time = new Date(normalized).getTime()
  return Number.isNaN(time) ? 0 : time
}

function formatVersionTime(value?: string) {
  const time = parseVersionTime(value)
  if (!time) return 'Unknown time'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(time))
}

export function BlogVersionHistoryPanel({
  versions,
  loading,
  onReload,
}: {
  versions: BlogVersion[]
  loading: boolean
  onReload: () => void
}) {
  const sortedVersions = [...versions].sort((a, b) => {
    const versionA = Number(a.version || 0)
    const versionB = Number(b.version || 0)
    if (versionA !== versionB) return versionB - versionA
    return parseVersionTime(b.created_at) - parseVersionTime(a.created_at)
  })

  return (
    <Card className="bg-[#F8F9FA] border-[#E7E7E7] rounded-2xl">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs tracking-wide uppercase text-[#64748B]">
          Version History
        </CardTitle>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-auto p-0 text-xs text-[#7D3BED]"
          onClick={onReload}
          disabled={loading}
        >
          Reload
        </Button>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading && <p className="text-xs text-[#64748B]">Loading...</p>}
        {!loading && versions.length === 0 && (
          <p className="text-xs text-[#64748B]">No versions yet.</p>
        )}
        {sortedVersions.slice(0, 5).map((version, index) => (
          <div
            key={`${version.version ?? index}-${version.created_at ?? index}`}
            className="flex items-start gap-2 text-xs text-[#64748B]"
          >
            <span
              className={`mt-1.5 h-2 w-2 rounded-full ${index === 0 ? 'bg-[#7D3BED]' : 'bg-[#d1d1d1]'}`}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-medium text-[#1E1E1E]">
                  {version.auto_save ? 'Auto-save' : `Version ${version.version ?? '-'}`}
                </p>
                {index === 0 ? (
                  <Badge className="h-5 rounded-full bg-[#f2e9ff] px-2 text-[10px] text-[#7D3BED]">
                    Latest
                  </Badge>
                ) : null}
              </div>
              <p>{formatVersionTime(version.created_at)}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

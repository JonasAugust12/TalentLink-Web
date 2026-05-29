'use client'

import { plainTextFromHtml } from '@/lib/blogAdmin'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface BlogEditorialChecksProps {
  content: string
  warnings: string[]
  card?: boolean
}

export function BlogEditorialChecks({ content, warnings, card = false }: BlogEditorialChecksProps) {
  const body = (
    <>
      <div className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
        <span>Body length: {plainTextFromHtml(content).length} chars</span>
        <span>Warnings: {warnings.length}</span>
      </div>
      {warnings.length > 0 ? (
        <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
          {warnings.map((warning) => (
            <li key={warning}>- {warning}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">No editorial warnings.</p>
      )}
    </>
  )

  if (!card) {
    return (
      <div className="rounded-xl border border-border/70 bg-muted/40 p-4">
        <p className="mb-3 text-sm font-semibold">Editorial checks</p>
        {body}
      </div>
    )
  }

  return (
    <Card className="bg-[#F8F9FA] border-[#E7E7E7] rounded-2xl">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs tracking-wide uppercase text-[#64748B]">
          Editorial Checks
        </CardTitle>
      </CardHeader>
      <CardContent>{body}</CardContent>
    </Card>
  )
}

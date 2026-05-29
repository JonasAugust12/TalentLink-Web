'use client'

import type { BlogPost } from '@/types/blog'
import { Card, CardContent } from '@/components/ui/card'

import { getBlogSummary } from './blogAdminShared'

interface AdminBlogSummaryProps {
  posts: BlogPost[]
  total: number
}

export function AdminBlogSummary({ posts, total }: AdminBlogSummaryProps) {
  const summary = getBlogSummary(posts, total)

  return (
    <aside className="space-y-4">
      <Card className="rounded-3xl border border-primary/20 bg-card/80">
        <CardContent className="p-5">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">Overview</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <SummaryStat label="Total posts" value={summary.total} />
            <SummaryStat label="Published" value={summary.published} />
            <SummaryStat label="Drafts" value={summary.draft} />
            <SummaryStat label="Needs SEO" value={summary.needsSeo} />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-3xl border border-border/60 bg-card/80">
        <CardContent className="p-5">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Publishing Checks
          </p>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li>Use one H1 only: the page title.</li>
            <li>Add a meta title, description, and cover alt text before publishing.</li>
            <li>Preview the article after changing media or formatting.</li>
          </ul>
        </CardContent>
      </Card>
    </aside>
  )
}

function SummaryStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-muted/40 p-3">
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs uppercase text-muted-foreground">{label}</p>
    </div>
  )
}

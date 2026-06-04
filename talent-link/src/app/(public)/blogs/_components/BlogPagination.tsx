import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'

interface BlogPaginationProps {
  page: number
  pageSize: number
  total: number
  query: Record<string, string | undefined>
  basePath?: string
  previousLabel: string
  nextLabel: string
}

function hrefFor(basePath: string, query: Record<string, string | undefined>, page: number) {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  if (page > 1) params.set('page', String(page))
  else params.delete('page')
  const qs = params.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

export default function BlogPagination({
  page,
  pageSize,
  total,
  query,
  basePath = '/blogs',
  previousLabel,
  nextLabel,
}: BlogPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  if (totalPages <= 1) return null

  return (
    <nav className="flex items-center justify-center gap-3 pt-4" aria-label="Blog pagination">
      <Button asChild variant="outline" disabled={page <= 1}>
        <Link
          href={hrefFor(basePath, query, Math.max(1, page - 1))}
          aria-disabled={page <= 1}
          className={page <= 1 ? 'pointer-events-none opacity-50' : undefined}
        >
          <ChevronLeft className="h-4 w-4" />
          {previousLabel}
        </Link>
      </Button>
      <span className="text-sm text-muted-foreground">
        {page} / {totalPages}
      </span>
      <Button asChild variant="outline" disabled={page >= totalPages}>
        <Link
          href={hrefFor(basePath, query, Math.min(totalPages, page + 1))}
          aria-disabled={page >= totalPages}
          className={page >= totalPages ? 'pointer-events-none opacity-50' : undefined}
        >
          {nextLabel}
          <ChevronRight className="h-4 w-4" />
        </Link>
      </Button>
    </nav>
  )
}

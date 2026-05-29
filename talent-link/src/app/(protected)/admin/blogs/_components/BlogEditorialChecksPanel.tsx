'use client'

import { BlogEditorialChecks } from './BlogEditorialChecks'

export function BlogEditorialChecksPanel({
  content,
  warnings,
}: {
  content: string
  warnings: string[]
}) {
  return <BlogEditorialChecks content={content} warnings={warnings} card />
}

'use client'

import Link from 'next/link'
import { Plus, Search } from 'lucide-react'

import {
  BLOG_STATUS_FILTERS,
  formatBlogStatusLabel,
  type BlogStatusFilter,
} from '@/app/(protected)/admin/blogs/_components/blogAdminShared'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface AdminBlogsHeaderProps {
  searchQuery: string
  statusFilter: BlogStatusFilter
  onSearchChange: (value: string) => void
  onStatusChange: (value: BlogStatusFilter) => void
}

export function AdminBlogsHeader({
  searchQuery,
  statusFilter,
  onSearchChange,
  onStatusChange,
}: AdminBlogsHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0">
        <h1 className="text-4xl font-semibold tracking-tight">Blogs</h1>
        <p className="mt-1 text-muted-foreground">
          Manage articles, SEO metadata, publishing state, and blog media.
        </p>
      </div>

      <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
        <div className="relative flex-1 lg:w-[360px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search posts..."
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-11 rounded-full border-border/60 bg-card pl-10 pr-4"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(value) => onStatusChange(value as BlogStatusFilter)}
        >
          <SelectTrigger className="h-11 w-full rounded-full border-border/60 bg-card capitalize sm:w-[150px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {BLOG_STATUS_FILTERS.map((status) => (
              <SelectItem key={status} value={status} className="capitalize">
                {status === 'all' ? 'All statuses' : formatBlogStatusLabel(status)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button asChild className="h-11 rounded-full px-6">
          <Link href="/admin/blogs/new">
            <Plus className="mr-2 h-4 w-4" />
            New Post
          </Link>
        </Button>
      </div>
    </div>
  )
}

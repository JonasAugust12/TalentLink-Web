'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { blogService } from '@/services/blogService'
import type { BlogPost } from '@/types/blog'
import { useDebounce } from '@/hooks/useDebounce'

import { AdminBlogList } from './_components/AdminBlogList'
import { AdminBlogPagination } from './_components/AdminBlogPagination'
import { AdminBlogSummary } from './_components/AdminBlogSummary'
import { AdminBlogsHeader } from './_components/AdminBlogsHeader'
import type { BlogStatusFilter } from './_components/blogAdminShared'

export default function AdminBlogsPage() {
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<BlogStatusFilter>('all')
  const debouncedSearch = useDebounce(searchQuery, 300)
  const [pagination, setPagination] = useState({ total: 0, limit: 12, offset: 0 })

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    try {
      const res = await blogService.listPosts({
        limit: pagination.limit,
        offset: pagination.offset,
        search: debouncedSearch || undefined,
        status: statusFilter === 'all' ? undefined : statusFilter,
        include_all_statuses: statusFilter === 'all',
      })
      setPosts(res.posts || [])
      setPagination((prev) => ({ ...prev, total: res.total }))
    } catch (error) {
      console.error(error)
      toast.error('Unable to load blog posts.')
    } finally {
      setLoading(false)
    }
  }, [pagination.limit, pagination.offset, debouncedSearch, statusFilter])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  useEffect(() => {
    setPagination((prev) => ({ ...prev, offset: 0 }))
  }, [debouncedSearch, statusFilter])

  const totalPages = Math.max(1, Math.ceil(pagination.total / pagination.limit))
  const currentPage = Math.floor(pagination.offset / pagination.limit) + 1

  const countLabel = useMemo(() => {
    if (loading) return 'Loading posts...'
    return `Showing ${posts.length} of ${pagination.total} posts`
  }, [loading, posts.length, pagination.total])

  const goToPage = (page: number) => {
    setPagination((prev) => ({ ...prev, offset: (page - 1) * prev.limit }))
  }

  const handlePublish = async (id: string) => {
    setActionLoading(`publish:${id}`)
    try {
      await blogService.publish(id)
      toast.success('Post published.')
      await fetchPosts()
    } catch (error) {
      console.error(error)
      toast.error('Unable to publish post.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async (id: string) => {
    setActionLoading(`delete:${id}`)
    try {
      await blogService.deletePost(id)
      toast.success('Post deleted.')
      await fetchPosts()
    } catch (error) {
      console.error(error)
      toast.error('Unable to delete post.')
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <AdminBlogsHeader
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        onSearchChange={setSearchQuery}
        onStatusChange={setStatusFilter}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div>
          <div className="mb-5 rounded-2xl border border-border/60 bg-card/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">{countLabel}</span>
              <span className="text-muted-foreground">
                Page <span className="font-medium text-foreground">{currentPage}</span> /{' '}
                <span className="font-medium text-foreground">{totalPages}</span>
              </span>
            </div>
          </div>

          <AdminBlogList
            posts={posts}
            loading={loading}
            actionLoading={actionLoading}
            onPublish={handlePublish}
            onDelete={handleDelete}
          />

          {!loading && (
            <AdminBlogPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={goToPage}
            />
          )}
        </div>

        <AdminBlogSummary posts={posts} total={pagination.total} />
      </div>
    </div>
  )
}

'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'

import { Button } from '@/components/ui/button'
import { getVisibleFeaturedPages } from '@/lib/adminFeatured'

interface AdminFeaturedPaginationProps {
  currentPage: number
  nextLabel: string
  onPageChange: (page: number) => void
  previousLabel: string
  totalPages: number
}

export function AdminFeaturedPagination({
  currentPage,
  nextLabel,
  onPageChange,
  previousLabel,
  totalPages,
}: AdminFeaturedPaginationProps) {
  if (totalPages <= 1) return null

  return (
    <motion.div
      className="mt-8 flex items-center justify-center gap-2"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
    >
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="transition-colors hover:bg-primary/10"
      >
        <ChevronLeft className="mr-1 h-4 w-4" />
        {previousLabel}
      </Button>
      <div className="flex items-center gap-1">
        {getVisibleFeaturedPages(currentPage, totalPages).map((pageNumber) => (
          <Button
            key={pageNumber}
            variant={currentPage === pageNumber ? 'default' : 'outline'}
            size="sm"
            onClick={() => onPageChange(pageNumber)}
            className="w-10 transition-colors hover:bg-primary/10"
          >
            {pageNumber}
          </Button>
        ))}
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="transition-colors hover:bg-primary/10"
      >
        {nextLabel}
        <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </motion.div>
  )
}

import { cn } from '@/lib/cn.ts'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface PaginationProps {
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  onPageChange: (page: number) => void
}

export default function Pagination({ currentPage, totalPages, totalItems, pageSize, onPageChange }: PaginationProps) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  const showingStart = (currentPage - 1) * pageSize + 1
  const showingEnd = Math.min(currentPage * pageSize, totalItems)

  // Show max 5 page buttons with ellipsis
  const getVisiblePages = () => {
    if (totalPages <= 5) return pages
    if (currentPage <= 3) return [...pages.slice(0, 5)]
    if (currentPage >= totalPages - 2) return [...pages.slice(-5)]
    return [currentPage - 2, currentPage - 1, currentPage, currentPage + 1, currentPage + 2]
  }

  return (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <p className="text-htc-caption text-text-muted">
        Showing {showingStart}-{showingEnd} of {totalItems} items
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1.5 text-htc-caption font-medium rounded-lg border border-gray-200 text-text-muted hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
        >
          <ChevronLeft size={14} /> Previous
        </button>
        {getVisiblePages().map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={cn(
              'w-8 h-8 rounded-lg text-htc-caption font-bold transition-colors',
              currentPage === page
                ? 'bg-htc-primary text-white'
                : 'text-text-muted hover:bg-gray-50'
            )}
          >
            {page}
          </button>
        ))}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1.5 text-htc-caption font-medium rounded-lg border border-gray-200 text-text-muted hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  )
}

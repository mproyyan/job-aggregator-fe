import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { PaginationMeta } from '@/types/api'

interface PaginationProps {
  meta: PaginationMeta
  onPageChange: (page: number) => void
}

function buildPageRange(current: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  const pages: (number | 'ellipsis')[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(totalPages - 1, current + 1)

  if (start > 2) pages.push('ellipsis')
  for (let p = start; p <= end; p += 1) {
    pages.push(p)
  }
  if (end < totalPages - 1) pages.push('ellipsis')
  pages.push(totalPages)

  return pages
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  const { page, limit, total, total_pages } = meta
  if (total === 0 || total_pages <= 1) return null

  const startItem = (page - 1) * limit + 1
  const endItem = Math.min(total, page * limit)
  const pages = buildPageRange(page, total_pages)

  return (
    <nav
      aria-label="Job results pagination"
      className="flex flex-col items-center justify-between gap-3 rounded-xl border border-hairline bg-surface px-4 py-3 sm:flex-row"
    >
      <p className="text-xs text-muted tabular-nums">
        Showing <span className="font-semibold text-ink">{startItem}</span>–
        <span className="font-semibold text-ink">{endItem}</span> of{' '}
        <span className="font-semibold text-ink">{total.toLocaleString('en-US')}</span>{' '}
        jobs
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-hairline bg-white px-2.5 text-xs font-medium text-ink transition-colors hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {pages.map((entry, idx) =>
          entry === 'ellipsis' ? (
            <span
              key={`ellipsis-${idx}`}
              className="px-1.5 text-xs text-stone-400"
              aria-hidden="true"
            >
              …
            </span>
          ) : (
            <button
              key={entry}
              type="button"
              onClick={() => onPageChange(entry)}
              aria-current={entry === page ? 'page' : undefined}
              className={`h-8 min-w-8 rounded-lg border px-2 font-mono text-xs font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                entry === page
                  ? 'border-teal-600 bg-brand text-white'
                  : 'border-hairline bg-white text-ink hover:bg-subtle'
              }`}
            >
              {entry}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= total_pages}
          aria-label="Next page"
          className="inline-flex h-8 items-center gap-1 rounded-lg border border-hairline bg-white px-2.5 text-xs font-medium text-ink transition-colors hover:bg-subtle disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}

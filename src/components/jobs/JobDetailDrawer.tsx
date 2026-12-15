import { Maximize2, X } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { useJobDetail } from '@/hooks/useApi'
import { JobDetailContent } from './JobDetailContent'

interface JobDetailDrawerProps {
  jobId: string | null
  onClose: () => void
}

export function JobDetailDrawer({ jobId, onClose }: JobDetailDrawerProps) {
  const { data: job, isLoading, isError, error, refetch } = useJobDetail(jobId)

  useEffect(() => {
    if (!jobId) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [jobId, onClose])

  if (!jobId) return null

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-job-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-zinc-950/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <div className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-hairline bg-surface shadow-2xl overscroll-contain">
        <div className="flex items-center justify-between border-b border-hairline px-5 py-3.5">
          <h2 id="drawer-job-title" className="text-sm font-semibold text-ink">
            Job Details
          </h2>
          <div className="flex items-center gap-2">
            <Link
              to={`/jobs/${jobId}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-white px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open full page</span>
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close job details"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-white text-muted transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {isLoading ? (
            <div className="animate-pulse space-y-4" aria-label="Loading job details…">
              <div className="flex gap-4">
                <div className="h-14 w-14 rounded-xl bg-stone-200/70" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 w-2/3 rounded bg-stone-200/80" />
                  <div className="h-4 w-1/3 rounded bg-stone-200/60" />
                </div>
              </div>
              <div className="h-24 rounded-xl bg-stone-200/60" />
              <div className="space-y-2">
                <div className="h-4 w-full rounded bg-stone-200/50" />
                <div className="h-4 w-full rounded bg-stone-200/50" />
                <div className="h-4 w-3/4 rounded bg-stone-200/50" />
              </div>
            </div>
          ) : isError ? (
            <ErrorBanner
              error={error}
              title="Failed to load job details"
              onRetry={() => void refetch()}
            />
          ) : job ? (
            <JobDetailContent job={job} />
          ) : null}
        </div>
      </div>
    </div>
  )
}

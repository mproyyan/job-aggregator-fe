import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { JobDetailContent } from '@/components/jobs/JobDetailContent'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { useJobDetail } from '@/hooks/useApi'
import { ApiError } from '@/lib/api'

export function JobDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: job, isLoading, isError, error, refetch } = useJobDetail(id)

  const isNotFound = error instanceof ApiError && error.status === 404

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-muted transition-colors hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to all jobs</span>
        </Link>
      </div>

      {isLoading ? (
        <div
          aria-label="Loading job details…"
          className="animate-pulse space-y-5 rounded-xl border border-hairline bg-surface p-6 sm:p-8"
        >
          <div className="flex gap-4">
            <div className="h-14 w-14 rounded-xl bg-stone-200/70" />
            <div className="flex-1 space-y-2">
              <div className="h-6 w-2/3 rounded bg-stone-200/80" />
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
      ) : isNotFound ? (
        <EmptyState
          title="Job listing not found"
          description="This canonical job ID does not exist or may have been removed."
          action={
            <Link
              to="/"
              className="inline-flex rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              Browse Job Listings
            </Link>
          }
        />
      ) : isError ? (
        <ErrorBanner
          error={error}
          title="Unable to load job details"
          onRetry={() => void refetch()}
        />
      ) : job ? (
        <div className="rounded-xl border border-hairline bg-surface p-6 sm:p-8">
          <JobDetailContent job={job} />
        </div>
      ) : null}
    </div>
  )
}

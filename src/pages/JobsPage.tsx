import { BriefcaseBusiness, SlidersHorizontal } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ActiveFilterChips } from '@/components/jobs/ActiveFilterChips'
import { JobCard } from '@/components/jobs/JobCard'
import { JobCardSkeleton } from '@/components/jobs/JobCardSkeleton'
import { JobDetailDrawer } from '@/components/jobs/JobDetailDrawer'
import { JobFilters } from '@/components/jobs/JobFilters'
import { JobSearchBar } from '@/components/jobs/JobSearchBar'
import { Pagination } from '@/components/jobs/Pagination'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import { useJobs } from '@/hooks/useApi'
import {
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  countActiveFilters,
  parseJobsSearchParams,
  serializeJobsSearchParams,
} from '@/lib/queryParams'
import type { JobsQueryParams } from '@/types/api'

export function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const params = useMemo(() => parseJobsSearchParams(searchParams), [searchParams])
  const activeFilterCount = useMemo(() => countActiveFilters(params), [params])

  const { data, isLoading, isFetching, isError, error, refetch } = useJobs(params)

  const updateParams = (patch: Partial<JobsQueryParams>, resetPage = true) => {
    const merged: JobsQueryParams = {
      ...params,
      ...patch,
      page: resetPage ? DEFAULT_PAGE : (patch.page ?? params.page ?? DEFAULT_PAGE),
    }
    setSearchParams(serializeJobsSearchParams(merged))
  }

  const resetAllFilters = () => {
    setSearchParams(
      serializeJobsSearchParams({
        page: DEFAULT_PAGE,
        limit: params.limit ?? DEFAULT_LIMIT,
      }),
    )
  }

  const jobs = data?.data ?? []
  const meta = data?.meta

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Indonesia Tech Job Listings
          </h1>
          <p className="mt-1 text-sm text-muted">
            Deduplicated openings from Dealls, Kalibrr, Glints, and JobStreet with
            direct portal apply links.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
          aria-expanded={mobileFiltersOpen}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-hairline bg-surface px-3 py-2 text-xs font-semibold text-ink hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 lg:hidden"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Filters</span>
          {activeFilterCount > 0 ? (
            <span className="rounded-full bg-brand px-1.5 py-0.5 font-mono text-[10px] text-white tabular-nums">
              {activeFilterCount}
            </span>
          ) : null}
        </button>
      </div>

      <JobSearchBar
        q={params.q}
        city={params.city}
        onSubmit={({ q, city }) => updateParams({ q, city }, true)}
      />

      <ActiveFilterChips
        params={params}
        onChange={(patch) => updateParams(patch, true)}
        onReset={resetAllFilters}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[272px_1fr]">
        <div className={mobileFiltersOpen ? 'block' : 'hidden lg:block'}>
          <JobFilters
            params={params}
            activeFilterCount={activeFilterCount}
            onChange={(patch) => updateParams(patch, true)}
            onReset={resetAllFilters}
          />
        </div>

        <section aria-label="Job results" className="min-w-0 space-y-4">
          {/* Status bar */}
          <div className="flex items-center justify-between text-xs text-muted">
            <p className="tabular-nums">
              {isLoading ? (
                'Loading jobs…'
              ) : meta ? (
                <>
                  Found{' '}
                  <span className="font-semibold text-ink">
                    {meta.total.toLocaleString('en-US')}
                  </span>{' '}
                  canonical {meta.total === 1 ? 'job' : 'jobs'}
                </>
              ) : (
                'Ready'
              )}
            </p>
            {isFetching && !isLoading ? (
              <span aria-live="polite" className="text-xs font-medium text-brand">
                Updating…
              </span>
            ) : null}
          </div>

          {isError ? (
            <ErrorBanner
              error={error}
              title="Unable to fetch job listings"
              onRetry={() => void refetch()}
            />
          ) : null}

          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <JobCardSkeleton key={i} />
              ))}
            </div>
          ) : !isError && jobs.length === 0 ? (
            <EmptyState
              icon={<BriefcaseBusiness className="h-5 w-5" aria-hidden="true" />}
              title="No matching jobs found"
              description={
                activeFilterCount > 0
                  ? 'Try broadening your keywords, lowering the minimum salary, or clearing some filters.'
                  : 'No canonical job listings are indexed yet. Check crawler telemetry or trigger a fresh crawl.'
              }
              action={
                activeFilterCount > 0 ? (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                  >
                    Clear All Filters
                  </button>
                ) : null
              }
            />
          ) : (
            <>
              <div className="space-y-3">
                {jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isSelected={selectedJobId === job.id}
                    onSelect={(id) => setSelectedJobId(id)}
                  />
                ))}
              </div>

              {meta ? (
                <Pagination
                  meta={meta}
                  onPageChange={(page) => {
                    updateParams({ page }, false)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                />
              ) : null}
            </>
          )}
        </section>
      </div>

      <JobDetailDrawer
        jobId={selectedJobId}
        onClose={() => setSelectedJobId(null)}
      />
    </div>
  )
}

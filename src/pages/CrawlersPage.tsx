import {
  Activity,
  CheckCircle2,
  Cpu,
  Database,
  FileCode2,
  KeyRound,
  Play,
  RefreshCw,
} from 'lucide-react'
import { useState } from 'react'
import { PortalHealthCard } from '@/components/crawlers/PortalHealthCard'
import { EmptyState } from '@/components/ui/EmptyState'
import { ErrorBanner } from '@/components/ui/ErrorBanner'
import {
  useCrawlerHealth,
  useHealthz,
  useTriggerCrawl,
} from '@/hooks/useApi'
import { getOpenApiSpecUrl } from '@/lib/api'
import { PORTAL_META } from '@/lib/format'
import type { Portal, TriggerCrawlResponse } from '@/types/api'

const API_KEY_STORAGE_KEY = 'loker.crawlTriggerApiKey'

function loadStoredApiKey(): string {
  try {
    return window.sessionStorage.getItem(API_KEY_STORAGE_KEY) ?? ''
  } catch {
    return ''
  }
}

export function CrawlersPage() {
  const healthz = useHealthz()
  const crawlerHealth = useCrawlerHealth()
  const triggerMutation = useTriggerCrawl()

  const [apiKey, setApiKey] = useState<string>(() => loadStoredApiKey())
  const [pendingTarget, setPendingTarget] = useState<Portal | 'all' | null>(null)
  const [lastQueued, setLastQueued] = useState<TriggerCrawlResponse | null>(null)

  const handleApiKeyChange = (value: string) => {
    setApiKey(value)
    try {
      if (value.trim()) {
        window.sessionStorage.setItem(API_KEY_STORAGE_KEY, value)
      } else {
        window.sessionStorage.removeItem(API_KEY_STORAGE_KEY)
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }

  const handleTrigger = async (target: Portal | 'all') => {
    setPendingTarget(target)
    setLastQueued(null)
    try {
      const result = await triggerMutation.mutateAsync({
        portal: target,
        apiKey,
      })
      setLastQueued(result)
    } catch {
      // Error state is exposed via triggerMutation.error
    } finally {
      setPendingTarget(null)
    }
  }

  const portals = crawlerHealth.data?.portals ?? []
  const sidecar = crawlerHealth.data?.sidecar

  const totalRuns = portals.reduce((sum, p) => sum + p.total_runs_24h, 0)
  const okRuns = portals.reduce((sum, p) => sum + p.ok_runs_24h, 0)
  const overallRate = totalRuns > 0 ? (okRuns / totalRuns) * 100 : 0

  const dbOk = !healthz.isError && healthz.data?.status === 'ok'
  const dbError =
    healthz.data && 'error' in healthz.data ? healthz.data.error : undefined

  return (
    <div className="space-y-6">
      {/* Header & Global Controls */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Crawler Health &amp; Telemetry
          </h1>
          <p className="mt-1 text-sm text-muted">
            Monitor 24-hour ingestion performance, sidecar availability, and enqueue
            on-demand portal seed jobs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center">
            <KeyRound
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-muted"
              aria-hidden="true"
            />
            <input
              type="password"
              value={apiKey}
              onChange={(e) => handleApiKeyChange(e.target.value)}
              placeholder="Trigger API key"
              aria-label="Crawl trigger API key"
              autoComplete="off"
              className="h-9 w-44 rounded-lg border border-hairline bg-surface pl-8 pr-2.5 text-xs text-ink placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            />
          </div>

          <a
            href={getOpenApiSpecUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <FileCode2 className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
            <span>OpenAPI YAML</span>
          </a>

          <button
            type="button"
            onClick={() => {
              void healthz.refetch()
              void crawlerHealth.refetch()
            }}
            disabled={crawlerHealth.isFetching}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:bg-subtle disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-muted ${
                crawlerHealth.isFetching ? 'animate-spin' : ''
              }`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            disabled={triggerMutation.isPending}
            onClick={() => void handleTrigger('all')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-semibold text-white transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {pendingTarget === 'all' ? 'Queueing…' : 'Trigger All Portals'}
            </span>
          </button>
        </div>
      </div>

      {/* Trigger Mutation Feedback */}
      <div aria-live="polite" className="space-y-3">
        {lastQueued ? (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              aria-hidden="true"
            />
            <div className="text-sm">
              <p className="font-semibold">
                Crawl seed {lastQueued.status || 'queued'}
              </p>
              <p className="mt-0.5 text-xs text-emerald-900">
                Enqueued portals:{' '}
                <span translate="no" className="font-medium">
                  {lastQueued.portals
                    .map((p) => PORTAL_META[p]?.label ?? p)
                    .join(', ')}
                </span>
                .
              </p>
            </div>
          </div>
        ) : null}

        {triggerMutation.isError ? (
          <ErrorBanner
            error={triggerMutation.error}
            title="Failed to enqueue crawl seed"
          />
        ) : null}
      </div>

      {/* System Summary Strip */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Service & DB Health */}
        <section
          aria-label="Service and database readiness"
          className="rounded-xl border border-hairline bg-surface p-4"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
              Service &amp; PostgreSQL
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                healthz.isLoading
                  ? 'border-stone-200 bg-stone-50 text-stone-600'
                  : dbOk
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {healthz.isLoading
                ? 'Checking…'
                : dbOk
                  ? 'Healthy'
                  : healthz.isError
                    ? 'Offline'
                    : 'Unavailable'}
            </span>
          </div>
          <p className="mt-2 font-mono text-sm font-semibold text-ink">
            {healthz.isLoading
              ? 'Pinging /healthz…'
              : dbOk
                ? 'Ready (200 OK)'
                : dbError
                  ? dbError
                  : 'Cannot reach backend'}
          </p>
        </section>

        {/* Sidecar Health */}
        <section
          aria-label="api-anything sidecar status"
          className="rounded-xl border border-hairline bg-surface p-4"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              <span translate="no">api-anything</span> Sidecar
            </span>
            <span
              className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                crawlerHealth.isLoading || !sidecar
                  ? 'border-stone-200 bg-stone-50 text-stone-600'
                  : sidecar.ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-red-200 bg-red-50 text-red-800'
              }`}
            >
              {crawlerHealth.isLoading || !sidecar
                ? 'Unknown'
                : sidecar.ok
                  ? 'Online'
                  : 'Degraded'}
            </span>
          </div>
          <p className="mt-2 font-mono text-sm font-semibold text-ink">
            {sidecar?.ok
              ? `v${sidecar.version || 'unknown'}`
              : sidecar?.error || (crawlerHealth.isLoading ? 'Loading…' : 'Unavailable')}
          </p>
        </section>

        {/* Aggregate 24h Runs */}
        <section
          aria-label="Aggregate 24-hour crawl metrics"
          className="rounded-xl border border-hairline bg-surface p-4"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              24h Aggregate Runs
            </span>
            <span className="font-mono text-xs font-semibold tabular-nums text-brand">
              {totalRuns > 0 ? `${overallRate.toFixed(1).replace(/\.0$/, '')}% ok` : '—'}
            </span>
          </div>
          <p className="mt-2 font-mono text-sm font-semibold tabular-nums text-ink">
            {crawlerHealth.isLoading
              ? 'Loading…'
              : `${okRuns.toLocaleString('en-US')} / ${totalRuns.toLocaleString('en-US')} successful`}
          </p>
        </section>
      </div>

      {/* Main Portal Telemetry Grid */}
      {crawlerHealth.isError ? (
        <ErrorBanner
          error={crawlerHealth.error}
          title="Unable to load crawler health"
          onRetry={() => void crawlerHealth.refetch()}
        />
      ) : crawlerHealth.isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              aria-hidden="true"
              className="h-64 animate-pulse rounded-xl border border-hairline bg-surface p-5"
            />
          ))}
        </div>
      ) : portals.length === 0 ? (
        <EmptyState
          title="No portal telemetry available"
          description="Trigger a crawl seed to start collecting 24-hour telemetry for Dealls, Kalibrr, Glints, and JobStreet."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {portals.map((portalHealth) => (
            <PortalHealthCard
              key={portalHealth.portal}
              health={portalHealth}
              isTriggering={pendingTarget === portalHealth.portal}
              disabled={triggerMutation.isPending}
              onTrigger={(portal) => void handleTrigger(portal)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

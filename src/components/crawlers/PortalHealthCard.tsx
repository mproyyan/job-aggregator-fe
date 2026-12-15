import { Play } from 'lucide-react'
import { PortalBadge } from '@/components/ui/PortalBadge'
import { CrawlStatusBadge } from '@/components/ui/StatusBadge'
import { formatDuration, formatRelativeTime } from '@/lib/format'
import type { CrawlerHealth, Portal } from '@/types/api'

interface PortalHealthCardProps {
  health: CrawlerHealth
  isTriggering: boolean
  disabled?: boolean
  onTrigger: (portal: Portal) => void
}

export function PortalHealthCard({
  health,
  isTriggering,
  disabled = false,
  onTrigger,
}: PortalHealthCardProps) {
  const clampedRate = Math.max(0, Math.min(100, health.success_rate_24h))
  const rateBarTone =
    clampedRate >= 90
      ? 'bg-emerald-500'
      : clampedRate >= 60
        ? 'bg-amber-500'
        : health.total_runs_24h === 0
          ? 'bg-stone-300'
          : 'bg-red-500'

  return (
    <article className="flex flex-col justify-between rounded-xl border border-hairline bg-surface p-5">
      <div>
        <div className="flex items-center justify-between gap-2">
          <PortalBadge portal={health.portal} size="md" />
          <CrawlStatusBadge status={health.last_status} />
        </div>

        {/* 24h Success Rate */}
        <div className="mt-4">
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-medium text-muted">24h Success Rate</span>
            <span className="font-mono font-semibold tabular-nums text-ink">
              {health.success_rate_24h.toFixed(1).replace(/\.0$/, '')}%{' '}
              <span className="font-normal text-muted">
                ({health.ok_runs_24h}/{health.total_runs_24h})
              </span>
            </span>
          </div>
          <div
            className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-subtle"
            role="progressbar"
            aria-valuenow={Math.round(clampedRate)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${health.portal} 24h success rate`}
          >
            <div
              className={`h-full rounded-full transition-[width] ${rateBarTone}`}
              style={{ width: `${clampedRate}%` }}
            />
          </div>
        </div>

        {/* Telemetry Grid */}
        <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-hairline pt-4 text-xs">
          <div>
            <dt className="text-muted">Last Tier</dt>
            <dd className="mt-0.5 font-mono font-semibold tabular-nums text-ink">
              T{health.last_tier}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Duration</dt>
            <dd className="mt-0.5 font-mono font-semibold tabular-nums text-ink">
              {formatDuration(health.last_duration_ms)}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Last Run</dt>
            <dd
              className="mt-0.5 font-mono font-medium tabular-nums text-ink"
              title={health.last_run_at}
            >
              {health.last_run_at ? formatRelativeTime(health.last_run_at) : 'Never'}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Heals (24h)</dt>
            <dd className="mt-0.5 font-mono font-semibold tabular-nums text-ink">
              {health.heal_count_24h}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Drifts (24h)</dt>
            <dd
              className={`mt-0.5 font-mono font-semibold tabular-nums ${
                health.drift_count_24h > 0 ? 'text-orange-700' : 'text-ink'
              }`}
            >
              {health.drift_count_24h}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Rate Limits</dt>
            <dd
              className={`mt-0.5 font-mono font-semibold tabular-nums ${
                health.rate_limit_count_24h > 0 ? 'text-amber-700' : 'text-ink'
              }`}
            >
              {health.rate_limit_count_24h}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-5 border-t border-hairline pt-4">
        <button
          type="button"
          disabled={disabled || isTriggering}
          onClick={() => onTrigger(health.portal)}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-hairline bg-white px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-teal-600 hover:bg-brand-soft hover:text-teal-900 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isTriggering ? 'Triggering…' : 'Trigger Crawl'}</span>
        </button>
      </div>
    </article>
  )
}

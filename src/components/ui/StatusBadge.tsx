import {
  CRAWL_STATUS_META,
  EMPLOYMENT_TYPE_LABELS,
  WORK_MODE_LABELS,
} from '@/lib/format'
import type { CrawlStatus, EmploymentType, WorkMode } from '@/types/api'

export function CrawlStatusBadge({ status }: { status: CrawlStatus }) {
  const meta = CRAWL_STATUS_META[status] ?? CRAWL_STATUS_META.error
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  )
}

export function WorkModeBadge({ mode }: { mode: WorkMode }) {
  const tone =
    mode === 'remote'
      ? 'bg-teal-50 text-teal-800 border-teal-200/80'
      : mode === 'hybrid'
        ? 'bg-sky-50 text-sky-800 border-sky-200/80'
        : mode === 'onsite'
          ? 'bg-stone-100 text-stone-700 border-stone-200'
          : 'bg-stone-50 text-stone-500 border-stone-200'

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${tone}`}
    >
      {WORK_MODE_LABELS[mode] ?? mode}
    </span>
  )
}

export function EmploymentTypeBadge({ type }: { type: EmploymentType }) {
  return (
    <span className="inline-flex items-center rounded-md border border-stone-200 bg-stone-50 px-2 py-0.5 text-xs font-medium text-stone-700">
      {EMPLOYMENT_TYPE_LABELS[type] ?? type}
    </span>
  )
}

import { X } from 'lucide-react'
import {
  EMPLOYMENT_TYPE_LABELS,
  PORTAL_META,
  WORK_MODE_LABELS,
  formatSalary,
} from '@/lib/format'
import type { JobsQueryParams } from '@/types/api'

interface FilterChip {
  key: string
  label: string
  onRemove: () => void
}

interface ActiveFilterChipsProps {
  params: JobsQueryParams
  onChange: (patch: Partial<JobsQueryParams>) => void
  onReset: () => void
}

export function ActiveFilterChips({
  params,
  onChange,
  onReset,
}: ActiveFilterChipsProps) {
  const chips: FilterChip[] = []

  if (params.q) {
    chips.push({
      key: 'q',
      label: `Search: “${params.q}”`,
      onRemove: () => onChange({ q: undefined }),
    })
  }
  if (params.city) {
    chips.push({
      key: 'city',
      label: `City: ${params.city}`,
      onRemove: () => onChange({ city: undefined }),
    })
  }
  if (params.work_mode) {
    chips.push({
      key: 'work_mode',
      label: `Mode: ${WORK_MODE_LABELS[params.work_mode]}`,
      onRemove: () => onChange({ work_mode: undefined }),
    })
  }
  if (params.employment_type) {
    chips.push({
      key: 'employment_type',
      label: `Type: ${EMPLOYMENT_TYPE_LABELS[params.employment_type]}`,
      onRemove: () => onChange({ employment_type: undefined }),
    })
  }
  if (params.source) {
    chips.push({
      key: 'source',
      label: `Portal: ${PORTAL_META[params.source].label}`,
      onRemove: () => onChange({ source: undefined }),
    })
  }
  if (typeof params.min_salary === 'number' && params.min_salary > 0) {
    const formatted = formatSalary(params.min_salary, undefined, 'IDR')
    chips.push({
      key: 'min_salary',
      label: `Salary: ${formatted ?? `>= ${params.min_salary}`}`,
      onRemove: () => onChange({ min_salary: undefined }),
    })
  }
  if (typeof params.days === 'number' && params.days >= 1) {
    chips.push({
      key: 'days',
      label: params.days === 1 ? 'Posted: Last 24h' : `Posted: Last ${params.days}d`,
      onRemove: () => onChange({ days: undefined }),
    })
  }

  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-brand-soft px-3 py-1 text-xs font-medium text-teal-900 transition-colors hover:bg-teal-100/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <span>{chip.label}</span>
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onReset}
        className="px-2 py-1 text-xs font-medium text-muted hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
      >
        Clear all
      </button>
    </div>
  )
}

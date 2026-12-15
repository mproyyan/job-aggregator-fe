import { RotateCcw } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  EMPLOYMENT_TYPE_LABELS,
  PORTAL_META,
  WORK_MODE_LABELS,
} from '@/lib/format'
import { DEFAULT_LIMIT } from '@/lib/queryParams'
import {
  EMPLOYMENT_TYPES,
  PORTALS,
  WORK_MODES,
  type EmploymentType,
  type JobsQueryParams,
  type Portal,
  type WorkMode,
} from '@/types/api'

const SALARY_PRESETS = [
  { label: '5 jt+', value: 5_000_000 },
  { label: '10 jt+', value: 10_000_000 },
  { label: '15 jt+', value: 15_000_000 },
  { label: '20 jt+', value: 20_000_000 },
  { label: '30 jt+', value: 30_000_000 },
]

const DAYS_OPTIONS = [
  { label: 'Any time', value: '' },
  { label: 'Last 24 hours', value: '1' },
  { label: 'Last 3 days', value: '3' },
  { label: 'Last 7 days', value: '7' },
  { label: 'Last 14 days', value: '14' },
  { label: 'Last 30 days', value: '30' },
]

const LIMIT_OPTIONS = [10, 20, 50]

interface JobFiltersProps {
  params: JobsQueryParams
  activeFilterCount: number
  onChange: (patch: Partial<JobsQueryParams>) => void
  onReset: () => void
}

export function JobFilters({
  params,
  activeFilterCount,
  onChange,
  onReset,
}: JobFiltersProps) {
  const [salaryInput, setSalaryInput] = useState(
    params.min_salary ? String(params.min_salary) : '',
  )

  useEffect(() => {
    setSalaryInput(params.min_salary ? String(params.min_salary) : '')
  }, [params.min_salary])

  const commitSalary = () => {
    const trimmed = salaryInput.trim()
    if (!trimmed) {
      if (params.min_salary !== undefined) {
        onChange({ min_salary: undefined })
      }
      return
    }
    const parsed = Number.parseInt(trimmed, 10)
    if (Number.isFinite(parsed) && parsed >= 0) {
      onChange({ min_salary: parsed > 0 ? parsed : undefined })
    }
  }

  return (
    <aside
      aria-label="Job filters"
      className="rounded-xl border border-hairline bg-surface p-4 sm:p-5"
    >
      <div className="flex items-center justify-between border-b border-hairline pb-3">
        <h2 className="text-sm font-semibold text-ink">Filters</h2>
        {activeFilterCount > 0 ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-brand hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            Reset all
          </button>
        ) : null}
      </div>

      <div className="mt-4 space-y-5">
        {/* Work Mode */}
        <fieldset>
          <legend className="text-xs font-semibold text-ink">Work Mode</legend>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {WORK_MODES.map((mode) => {
              const selected = params.work_mode === mode
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onChange({
                      work_mode: selected ? undefined : (mode as WorkMode),
                    })
                  }
                  className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    selected
                      ? 'border-teal-600 bg-brand-soft text-teal-900'
                      : 'border-hairline bg-white text-muted hover:bg-subtle hover:text-ink'
                  }`}
                >
                  {WORK_MODE_LABELS[mode]}
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* Employment Type */}
        <div>
          <label
            htmlFor="filter-employment-type"
            className="block text-xs font-semibold text-ink"
          >
            Employment Type
          </label>
          <select
            id="filter-employment-type"
            name="employment_type"
            value={params.employment_type ?? ''}
            onChange={(e) =>
              onChange({
                employment_type: (e.target.value || undefined) as
                  | EmploymentType
                  | undefined,
              })
            }
            className="mt-2 h-9 w-full rounded-lg border border-hairline bg-white px-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <option value="">All types</option>
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {EMPLOYMENT_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>

        {/* Portal Source */}
        <fieldset>
          <legend className="text-xs font-semibold text-ink">Portal Source</legend>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {PORTALS.map((portal) => {
              const selected = params.source === portal
              return (
                <button
                  key={portal}
                  type="button"
                  aria-pressed={selected}
                  translate="no"
                  onClick={() =>
                    onChange({
                      source: selected ? undefined : (portal as Portal),
                    })
                  }
                  className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    selected
                      ? 'border-teal-600 bg-brand-soft text-teal-900'
                      : 'border-hairline bg-white text-muted hover:bg-subtle hover:text-ink'
                  }`}
                >
                  {PORTAL_META[portal].label}
                </button>
              )
            })}
          </div>
        </fieldset>

        {/* Minimum Monthly Salary */}
        <div>
          <label
            htmlFor="filter-min-salary"
            className="block text-xs font-semibold text-ink"
          >
            Min Monthly Salary (IDR)
          </label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SALARY_PRESETS.map((preset) => {
              const selected = params.min_salary === preset.value
              return (
                <button
                  key={preset.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onChange({
                      min_salary: selected ? undefined : preset.value,
                    })
                  }
                  className={`rounded-md border px-2 py-1 font-mono text-[11px] font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    selected
                      ? 'border-teal-600 bg-brand-soft text-teal-900'
                      : 'border-hairline bg-white text-muted hover:bg-subtle hover:text-ink'
                  }`}
                >
                  {preset.label}
                </button>
              )
            })}
          </div>
          <div className="mt-2 flex gap-1.5">
            <input
              id="filter-min-salary"
              name="min_salary"
              type="number"
              inputMode="numeric"
              min={0}
              step={1000000}
              value={salaryInput}
              onChange={(e) => setSalaryInput(e.target.value)}
              onBlur={commitSalary}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  commitSalary()
                }
              }}
              placeholder="e.g. 12000000…"
              className="h-9 w-full rounded-lg border border-hairline bg-white px-2.5 font-mono text-xs tabular-nums text-ink placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            />
            <button
              type="button"
              onClick={commitSalary}
              className="shrink-0 rounded-lg border border-hairline bg-subtle px-2.5 text-xs font-medium text-ink hover:bg-stone-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              Apply
            </button>
          </div>
        </div>

        {/* Posted Within */}
        <div>
          <label htmlFor="filter-days" className="block text-xs font-semibold text-ink">
            Posted Within
          </label>
          <select
            id="filter-days"
            name="days"
            value={params.days ? String(params.days) : ''}
            onChange={(e) =>
              onChange({
                days: e.target.value ? Number.parseInt(e.target.value, 10) : undefined,
              })
            }
            className="mt-2 h-9 w-full rounded-lg border border-hairline bg-white px-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            {DAYS_OPTIONS.map((opt) => (
              <option key={opt.label} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Page Size */}
        <div>
          <label htmlFor="filter-limit" className="block text-xs font-semibold text-ink">
            Results Per Page
          </label>
          <select
            id="filter-limit"
            name="limit"
            value={String(params.limit ?? DEFAULT_LIMIT)}
            onChange={(e) =>
              onChange({
                limit: Number.parseInt(e.target.value, 10) || DEFAULT_LIMIT,
              })
            }
            className="mt-2 h-9 w-full rounded-lg border border-hairline bg-white px-2.5 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            {LIMIT_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} jobs
              </option>
            ))}
          </select>
        </div>
      </div>
    </aside>
  )
}

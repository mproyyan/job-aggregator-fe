import {
  EMPLOYMENT_TYPES,
  PORTALS,
  WORK_MODES,
  type EmploymentType,
  type JobsQueryParams,
  type Portal,
  type WorkMode,
} from '@/types/api'

export const DEFAULT_PAGE = 1
export const DEFAULT_LIMIT = 20

function isValidEnum<T extends readonly string[]>(
  value: string | null,
  allowed: T,
): value is T[number] {
  return value !== null && (allowed as readonly string[]).includes(value)
}

function parsePositiveInt(value: string | null, min: number, max?: number): number | undefined {
  if (!value) return undefined
  const parsed = Number.parseInt(value, 10)
  if (!Number.isFinite(parsed) || parsed < min) return undefined
  if (typeof max === 'number' && parsed > max) return max
  return parsed
}

/**
 * Parses URLSearchParams into validated JobsQueryParams.
 */
export function parseJobsSearchParams(searchParams: URLSearchParams): JobsQueryParams {
  const q = searchParams.get('q')?.trim() || undefined
  const city = searchParams.get('city')?.trim() || undefined

  const rawWorkMode = searchParams.get('work_mode')
  const work_mode: WorkMode | undefined = isValidEnum(rawWorkMode, WORK_MODES)
    ? rawWorkMode
    : undefined

  const rawEmploymentType = searchParams.get('employment_type')
  const employment_type: EmploymentType | undefined = isValidEnum(
    rawEmploymentType,
    EMPLOYMENT_TYPES,
  )
    ? rawEmploymentType
    : undefined

  const rawSource = searchParams.get('source')
  const source: Portal | undefined = isValidEnum(rawSource, PORTALS) ? rawSource : undefined

  const min_salary = parsePositiveInt(searchParams.get('min_salary'), 0)
  const days = parsePositiveInt(searchParams.get('days'), 1)
  const page = parsePositiveInt(searchParams.get('page'), 1) ?? DEFAULT_PAGE
  const limit = parsePositiveInt(searchParams.get('limit'), 1, 100) ?? DEFAULT_LIMIT

  return {
    q,
    city,
    work_mode,
    employment_type,
    min_salary,
    source,
    days,
    page,
    limit,
  }
}

/**
 * Serializes JobsQueryParams into clean URLSearchParams (omitting default page/limit).
 */
export function serializeJobsSearchParams(params: JobsQueryParams): URLSearchParams {
  const next = new URLSearchParams()

  if (params.q?.trim()) next.set('q', params.q.trim())
  if (params.city?.trim()) next.set('city', params.city.trim())
  if (params.work_mode) next.set('work_mode', params.work_mode)
  if (params.employment_type) next.set('employment_type', params.employment_type)
  if (typeof params.min_salary === 'number' && params.min_salary > 0) {
    next.set('min_salary', String(Math.floor(params.min_salary)))
  }
  if (params.source) next.set('source', params.source)
  if (typeof params.days === 'number' && params.days >= 1) {
    next.set('days', String(Math.floor(params.days)))
  }
  if (typeof params.page === 'number' && params.page > DEFAULT_PAGE) {
    next.set('page', String(Math.floor(params.page)))
  }
  if (typeof params.limit === 'number' && params.limit !== DEFAULT_LIMIT) {
    next.set('limit', String(Math.min(100, Math.max(1, Math.floor(params.limit)))))
  }

  return next
}

/**
 * Counts how many search/filter criteria (excluding pagination) are currently active.
 */
export function countActiveFilters(params: JobsQueryParams): number {
  let count = 0
  if (params.q?.trim()) count += 1
  if (params.city?.trim()) count += 1
  if (params.work_mode) count += 1
  if (params.employment_type) count += 1
  if (typeof params.min_salary === 'number' && params.min_salary > 0) count += 1
  if (params.source) count += 1
  if (typeof params.days === 'number' && params.days >= 1) count += 1
  return count
}

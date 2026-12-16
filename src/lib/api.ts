import type {
  CanonicalJob,
  CrawlerHealthResponse,
  ErrorResponse,
  HealthzErrorResponse,
  HealthzOkResponse,
  HealthzResponse,
  JobsQueryParams,
  ListJobsResponse,
  Portal,
  TriggerCrawlResponse,
} from '@/types/api'

const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '')

export class ApiError extends Error {
  readonly status: number
  readonly isNetworkError: boolean

  constructor(message: string, status = 0, isNetworkError = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.isNetworkError = isNetworkError
  }
}

function normalizeJob(job: CanonicalJob): CanonicalJob {
  return {
    ...job,
    skills: Array.isArray(job.skills) ? job.skills : [],
    sources: Array.isArray(job.sources) ? job.sources : [],
  }
}

async function parseJsonSafe<T>(response: Response): Promise<T | null> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text) as T
  } catch {
    return null
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, init)
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network request failed'
    throw new ApiError(
      `Unable to reach API at ${API_BASE_URL} (${detail})`,
      0,
      true,
    )
  }

  if (!response.ok) {
    const payload = await parseJsonSafe<Partial<ErrorResponse>>(response)
    const message =
      payload?.message ||
      `Request failed with status ${response.status} ${response.statusText}`.trim()
    throw new ApiError(message, response.status, false)
  }

  const data = await parseJsonSafe<T>(response)
  if (data === null) {
    throw new ApiError('Unexpected empty response from server', response.status, false)
  }
  return data
}

/**
 * Checks service and PostgreSQL database readiness (`GET /healthz`).
 * Parses both 200 OK and 503 Service Unavailable JSON payloads without throwing on 503.
 */
export async function getHealthz(signal?: AbortSignal): Promise<HealthzResponse> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}/healthz`, { signal })
  } catch (err) {
    const detail = err instanceof Error ? err.message : 'Network request failed'
    throw new ApiError(
      `Unable to reach API at ${API_BASE_URL} (${detail})`,
      0,
      true,
    )
  }

  if (response.status === 503) {
    const payload = await parseJsonSafe<Partial<HealthzErrorResponse>>(response)
    return {
      status: payload?.status || 'error',
      error: payload?.error || 'database unavailable',
    }
  }

  if (!response.ok) {
    const payload = await parseJsonSafe<Partial<ErrorResponse>>(response)
    throw new ApiError(
      payload?.message || `Health check failed with status ${response.status}`,
      response.status,
      false,
    )
  }

  const payload = await parseJsonSafe<HealthzOkResponse>(response)
  return payload ?? { status: 'ok' }
}

/**
 * Searches and filters deduplicated canonical job listings (`GET /api/jobs`).
 */
export async function listJobs(
  params: JobsQueryParams = {},
  signal?: AbortSignal,
): Promise<ListJobsResponse> {
  const search = new URLSearchParams()

  if (params.q?.trim()) search.set('q', params.q.trim())
  if (params.city?.trim()) search.set('city', params.city.trim())
  if (params.work_mode) search.set('work_mode', params.work_mode)
  if (params.employment_type) search.set('employment_type', params.employment_type)
  if (typeof params.min_salary === 'number' && !Number.isNaN(params.min_salary) && params.min_salary >= 0) {
    search.set('min_salary', String(Math.floor(params.min_salary)))
  }
  if (params.source) search.set('source', params.source)
  if (typeof params.days === 'number' && !Number.isNaN(params.days) && params.days >= 1) {
    search.set('days', String(Math.floor(params.days)))
  }
  if (typeof params.page === 'number' && !Number.isNaN(params.page) && params.page >= 1) {
    search.set('page', String(Math.floor(params.page)))
  }
  if (typeof params.limit === 'number' && !Number.isNaN(params.limit) && params.limit >= 1) {
    search.set('limit', String(Math.min(100, Math.floor(params.limit))))
  }

  const qs = search.toString()
  const result = await request<ListJobsResponse>(`/api/jobs${qs ? `?${qs}` : ''}`, { signal })

  return {
    data: Array.isArray(result.data) ? result.data.map(normalizeJob) : [],
    meta: result.meta ?? {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      total: 0,
      total_pages: 0,
    },
  }
}

/**
 * Fetches full canonical job details including untruncated description and all sources (`GET /api/jobs/{id}`).
 */
export async function getJobById(id: string, signal?: AbortSignal): Promise<CanonicalJob> {
  const job = await request<CanonicalJob>(`/api/jobs/${encodeURIComponent(id)}`, { signal })
  return normalizeJob(job)
}

/**
 * Fetches 24-hour crawler metrics and sidecar health (`GET /api/health/crawlers`).
 */
export async function getCrawlerHealth(signal?: AbortSignal): Promise<CrawlerHealthResponse> {
  const res = await request<CrawlerHealthResponse>('/api/health/crawlers', { signal })
  return {
    sidecar: res.sidecar ?? { ok: false, error: 'Missing sidecar status' },
    portals: Array.isArray(res.portals) ? res.portals : [],
  }
}

/**
 * Enqueues an on-demand crawl seed for one portal or all portals (`POST /api/crawls/trigger`).
 */
export async function triggerCrawl(
  portal: Portal | 'all' = 'all',
  apiKey?: string,
): Promise<TriggerCrawlResponse> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  const trimmedKey = apiKey?.trim()
  if (trimmedKey) {
    headers['X-API-Key'] = trimmedKey
  }

  const res = await request<TriggerCrawlResponse>('/api/crawls/trigger', {
    method: 'POST',
    headers,
    body: JSON.stringify({ portal }),
  })
  return {
    status: res.status,
    portals: Array.isArray(res.portals) ? res.portals : [],
  }
}

export function getOpenApiSpecUrl(): string {
  return `${API_BASE_URL}/openapi.yaml`
}

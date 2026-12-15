export const PORTALS = ['dealls', 'kalibrr', 'glints', 'jobstreet'] as const
export type Portal = (typeof PORTALS)[number]

export const WORK_MODES = ['remote', 'hybrid', 'onsite', 'unknown'] as const
export type WorkMode = (typeof WORK_MODES)[number]

export const EMPLOYMENT_TYPES = [
  'full_time',
  'part_time',
  'contract',
  'internship',
  'freelance',
  'unknown',
] as const
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number]

export const CRAWL_STATUSES = ['ok', 'rate', 'blocked', 'drift', 'error', 'never'] as const
export type CrawlStatus = (typeof CRAWL_STATUSES)[number]

export interface JobSourceLink {
  id?: string
  canonical_job_id?: string
  source: Portal
  source_job_id?: string
  apply_url: string
  is_active: boolean
  first_seen_at?: string
  last_seen_at: string
  application_end_date?: string
}

export interface CanonicalJob {
  id: string
  title: string
  company_name: string
  company_logo_url?: string
  city?: string
  country: string
  work_mode: WorkMode
  employment_type: EmploymentType
  salary_min?: number
  salary_max?: number
  salary_currency: string
  description?: string
  skills: string[]
  published_at?: string
  application_end_date?: string
  is_active: boolean
  created_at: string
  updated_at: string
  sources: JobSourceLink[]
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  total_pages: number
}

export interface ListJobsResponse {
  data: CanonicalJob[]
  meta: PaginationMeta
}

export interface SidecarStatus {
  ok: boolean
  version?: string
  error?: string
}

export interface CrawlerHealth {
  portal: Portal
  total_runs_24h: number
  ok_runs_24h: number
  success_rate_24h: number
  last_status: CrawlStatus
  last_tier: number
  heal_count_24h: number
  drift_count_24h: number
  rate_limit_count_24h: number
  last_duration_ms: number
  last_run_at?: string
}

export interface CrawlerHealthResponse {
  sidecar: SidecarStatus
  portals: CrawlerHealth[]
}

export interface TriggerCrawlRequest {
  portal?: Portal | 'all'
}

export interface TriggerCrawlResponse {
  status: string
  portals: Portal[]
}

export interface HealthzOkResponse {
  status: 'ok' | string
}

export interface HealthzErrorResponse {
  status: 'error' | string
  error: string
}

export type HealthzResponse = HealthzOkResponse | HealthzErrorResponse

export interface ErrorResponse {
  message: string
}

export interface JobsQueryParams {
  q?: string
  city?: string
  work_mode?: WorkMode
  employment_type?: EmploymentType
  min_salary?: number
  source?: Portal
  days?: number
  page?: number
  limit?: number
}

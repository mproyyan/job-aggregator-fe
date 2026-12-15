import {
  type CrawlStatus,
  type EmploymentType,
  type Portal,
  type WorkMode,
} from '@/types/api'

export interface PortalMeta {
  label: string
  badgeClass: string
  dotClass: string
}

export const PORTAL_META: Record<Portal, PortalMeta> = {
  dealls: {
    label: 'Dealls',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    dotClass: 'bg-indigo-500',
  },
  kalibrr: {
    label: 'Kalibrr',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200/80',
    dotClass: 'bg-sky-500',
  },
  glints: {
    label: 'Glints',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
    dotClass: 'bg-amber-500',
  },
  jobstreet: {
    label: 'JobStreet',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200/80',
    dotClass: 'bg-rose-500',
  },
}

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'On-site',
  unknown: 'Unspecified',
}

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  full_time: 'Full-time',
  part_time: 'Part-time',
  contract: 'Contract',
  internship: 'Internship',
  freelance: 'Freelance',
  unknown: 'Unspecified',
}

export interface CrawlStatusMeta {
  label: string
  badgeClass: string
  dotClass: string
}

export const CRAWL_STATUS_META: Record<CrawlStatus, CrawlStatusMeta> = {
  ok: {
    label: 'Healthy',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dotClass: 'bg-emerald-500',
  },
  rate: {
    label: 'Rate Limited',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
  },
  blocked: {
    label: 'Blocked',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-500',
  },
  drift: {
    label: 'Schema Drift',
    badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
    dotClass: 'bg-orange-500',
  },
  error: {
    label: 'Error',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    dotClass: 'bg-red-500',
  },
  never: {
    label: 'Never Run',
    badgeClass: 'bg-stone-100 text-stone-600 border-stone-200',
    dotClass: 'bg-stone-400',
  },
}

function formatCompactIdrValue(amount: number): string {
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000
    const formatted = Number.isInteger(millions)
      ? String(millions)
      : millions.toFixed(1).replace(/\.0$/, '')
    return `Rp ${formatted} jt`
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  })
    .format(amount)
    .replace(/\u00a0/g, ' ')
}

function formatCurrencyValue(amount: number, currency: string): string {
  const code = (currency || 'IDR').toUpperCase()
  if (code === 'IDR') {
    return formatCompactIdrValue(amount)
  }
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 0,
    }).format(amount)
  } catch {
    return `${code} ${amount.toLocaleString('en-US')}`
  }
}

/**
 * Formats monthly salary range (e.g., "Rp 12 jt – Rp 18 jt / mo").
 * Returns null if neither min nor max is a positive number.
 */
export function formatSalary(
  min?: number,
  max?: number,
  currency = 'IDR',
): string | null {
  const hasMin = typeof min === 'number' && Number.isFinite(min) && min > 0
  const hasMax = typeof max === 'number' && Number.isFinite(max) && max > 0

  if (!hasMin && !hasMax) return null

  const code = (currency || 'IDR').toUpperCase()
  const suffix = code === 'IDR' ? '/bln' : '/mo'

  if (hasMin && hasMax) {
    if (min === max) {
      return `${formatCurrencyValue(min, code)} ${suffix}`
    }
    const low = Math.min(min, max)
    const high = Math.max(min, max)
    return `${formatCurrencyValue(low, code)} – ${formatCurrencyValue(high, code)} ${suffix}`
  }

  if (hasMin) {
    return `From ${formatCurrencyValue(min, code)} ${suffix}`
  }

  return `Up to ${formatCurrencyValue(max!, code)} ${suffix}`
}

/**
 * Formats an ISO timestamp into concise relative time (e.g., "5m ago", "2d ago").
 */
export function formatRelativeTime(
  isoString?: string,
  now: number = Date.now(),
): string {
  if (!isoString) return 'Unknown'
  const timestamp = Date.parse(isoString)
  if (Number.isNaN(timestamp)) return 'Unknown'

  const diffSeconds = Math.floor((now - timestamp) / 1000)
  if (diffSeconds < 0) {
    return formatDate(isoString)
  }
  if (diffSeconds < 60) return 'Just now'

  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 60) return `${diffMinutes}m ago`

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours}h ago`

  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 30) return `${diffDays}d ago`

  return formatDate(isoString)
}

/**
 * Formats an ISO timestamp into a clean human-readable date.
 */
export function formatDate(isoString?: string): string {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return '—'

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

/**
 * Formats a duration in milliseconds into ms or seconds.
 */
export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '0 ms'
  if (ms < 1000) return `${Math.round(ms)} ms`
  return `${(ms / 1000).toFixed(2).replace(/\.?0+$/, '')} s`
}

/**
 * Derives 1-2 uppercase initials from a company name for fallback avatars.
 */
export function getCompanyInitials(companyName: string): string {
  const cleaned = companyName
    .replace(/^(PT|CV|UD|Yayasan|Perum)\s+/i, '')
    .trim()
  if (!cleaned) return '?'

  const words = cleaned.split(/\s+/).filter(Boolean)
  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase()
  }
  return `${words[0][0]}${words[1][0]}`.toUpperCase()
}

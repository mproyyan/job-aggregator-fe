import {
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
} from 'lucide-react'
import { useState } from 'react'
import { CompanyLogo } from '@/components/ui/CompanyLogo'
import { PortalBadge } from '@/components/ui/PortalBadge'
import { EmploymentTypeBadge, WorkModeBadge } from '@/components/ui/StatusBadge'
import {
  PORTAL_META,
  formatDate,
  formatRelativeTime,
  formatSalary,
} from '@/lib/format'
import type { CanonicalJob } from '@/types/api'

interface JobDetailContentProps {
  job: CanonicalJob
}

export function JobDetailContent({ job }: JobDetailContentProps) {
  const [copied, setCopied] = useState(false)

  const salary = formatSalary(job.salary_min, job.salary_max, job.salary_currency)
  const location = [job.city, job.country].filter(Boolean).join(', ')
  const activeSources = job.sources.filter((s) => s.is_active)

  const handleCopyLink = async () => {
    const shareUrl = `${window.location.origin}/jobs/${job.id}`
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  }

  return (
    <div className="space-y-6">
      {/* Header summary */}
      <div className="flex items-start gap-4">
        <CompanyLogo
          companyName={job.company_name}
          logoUrl={job.company_logo_url}
          size="lg"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                job.is_active
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-stone-200 bg-stone-100 text-stone-600'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  job.is_active ? 'bg-emerald-500' : 'bg-stone-400'
                }`}
                aria-hidden="true"
              />
              {job.is_active ? 'Active listing' : 'Closed / Inactive'}
            </span>
            {salary ? (
              <span className="rounded-lg border border-teal-200 bg-brand-soft px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-teal-900">
                {salary}
              </span>
            ) : null}
          </div>

          <h2 className="mt-2 text-xl font-bold tracking-tight text-ink text-pretty sm:text-2xl">
            {job.title}
          </h2>
          <p className="mt-1 text-sm font-semibold text-muted">{job.company_name}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            {location ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                <span>{location}</span>
              </span>
            ) : null}
            <WorkModeBadge mode={job.work_mode} />
            <EmploymentTypeBadge type={job.employment_type} />
            {job.published_at ? (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                <span>Published {formatDate(job.published_at)}</span>
              </span>
            ) : null}
            {job.application_end_date ? (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                <span>Closes {formatDate(job.application_end_date)}</span>
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Primary Apply CTAs */}
      <section
        aria-label="Apply links"
        className="rounded-xl border border-hairline bg-subtle/60 p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-ink">Apply on Portal</h3>
            <p className="text-xs text-muted">
              {activeSources.length > 0
                ? `Available on ${activeSources.length} active ${activeSources.length === 1 ? 'portal' : 'portals'}.`
                : 'No active portal links remain for this listing.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-hairline bg-white px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                <span>Copy permalink</span>
              </>
            )}
          </button>
        </div>

        {activeSources.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {activeSources.map((src) => (
              <a
                key={`${src.source}-${src.apply_url}`}
                href={src.apply_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                <span translate="no">Apply on {PORTAL_META[src.source].label}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        ) : null}
      </section>

      {/* Skills */}
      {job.skills.length > 0 ? (
        <section aria-label="Required skills">
          <h3 className="text-sm font-semibold text-ink">Skills</h3>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {job.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-hairline bg-white px-2.5 py-1 text-xs font-medium text-ink"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      {/* Full Description */}
      <section aria-label="Job description">
        <h3 className="text-sm font-semibold text-ink">Job Description</h3>
        {job.description ? (
          <div className="mt-2 max-w-prose whitespace-pre-line text-sm leading-relaxed text-stone-700 break-words">
            {job.description}
          </div>
        ) : (
          <p className="mt-2 text-sm italic text-muted">
            No full description provided by the source portal.
          </p>
        )}
      </section>

      {/* Linked Portal Sources History */}
      {job.sources.length > 0 ? (
        <section aria-label="Portal source history">
          <h3 className="text-sm font-semibold text-ink">
            Linked Portal Sources ({job.sources.length})
          </h3>
          <div className="mt-2 overflow-x-auto rounded-xl border border-hairline bg-white">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead className="border-b border-hairline bg-subtle/70 text-muted">
                <tr>
                  <th className="px-3 py-2.5 font-semibold">Portal</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-3 py-2.5 font-semibold">First Seen</th>
                  <th className="px-3 py-2.5 font-semibold">Last Seen</th>
                  <th className="px-3 py-2.5 font-semibold text-right">Listing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {job.sources.map((src) => (
                  <tr key={`${src.source}-${src.source_job_id ?? src.apply_url}`}>
                    <td className="px-3 py-2.5">
                      <PortalBadge portal={src.source} isActive={src.is_active} />
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`font-medium ${
                          src.is_active ? 'text-emerald-700' : 'text-stone-500'
                        }`}
                      >
                        {src.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-muted tabular-nums">
                      {src.first_seen_at ? formatDate(src.first_seen_at) : '—'}
                    </td>
                    <td
                      className="px-3 py-2.5 text-muted tabular-nums"
                      title={src.last_seen_at}
                    >
                      {formatRelativeTime(src.last_seen_at)}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <a
                        href={src.apply_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                      >
                        <span>Open</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {/* Canonical Metadata */}
      <footer className="border-t border-hairline pt-4 text-xs text-muted">
        <dl className="flex flex-wrap gap-x-6 gap-y-1.5">
          <div className="flex items-center gap-1.5">
            <dt className="font-medium text-stone-500">Canonical ID:</dt>
            <dd translate="no" className="font-mono text-[11px] text-ink">
              {job.id}
            </dd>
          </div>
          <div className="flex items-center gap-1.5">
            <dt className="font-medium text-stone-500">Indexed:</dt>
            <dd className="tabular-nums">{formatDate(job.created_at)}</dd>
          </div>
          <div className="flex items-center gap-1.5">
            <dt className="font-medium text-stone-500">Updated:</dt>
            <dd className="tabular-nums">{formatRelativeTime(job.updated_at)}</dd>
          </div>
        </dl>
      </footer>
    </div>
  )
}

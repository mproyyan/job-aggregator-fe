import { CalendarClock, MapPin } from 'lucide-react'
import { CompanyLogo } from '@/components/ui/CompanyLogo'
import { PortalBadge } from '@/components/ui/PortalBadge'
import { EmploymentTypeBadge, WorkModeBadge } from '@/components/ui/StatusBadge'
import { formatRelativeTime, formatSalary } from '@/lib/format'
import type { CanonicalJob } from '@/types/api'

interface JobCardProps {
  job: CanonicalJob
  isSelected?: boolean
  onSelect: (jobId: string) => void
}

export function JobCard({ job, isSelected = false, onSelect }: JobCardProps) {
  const salary = formatSalary(job.salary_min, job.salary_max, job.salary_currency)
  const location = [job.city, job.country].filter(Boolean).join(', ')
  const timestamp = job.published_at ?? job.created_at
  const activeSources = job.sources.filter((s) => s.is_active)
  const displayedSources = activeSources.length > 0 ? activeSources : job.sources
  const visibleSkills = job.skills.slice(0, 5)
  const extraSkills = Math.max(0, job.skills.length - visibleSkills.length)

  return (
    <article
      className={`group relative rounded-xl border bg-surface p-5 transition-colors hover:border-teal-600/50 ${
        isSelected
          ? 'border-teal-600 ring-1 ring-teal-600/30'
          : 'border-hairline'
      }`}
    >
      <div className="flex items-start gap-4">
        <CompanyLogo
          companyName={job.company_name}
          logoUrl={job.company_logo_url}
          size="md"
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h3 className="text-base font-semibold leading-snug text-ink text-pretty">
                <button
                  type="button"
                  onClick={() => onSelect(job.id)}
                  className="text-left transition-colors group-hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 after:absolute after:inset-0 after:rounded-xl"
                >
                  {job.title}
                </button>
              </h3>
              <p className="mt-0.5 truncate text-sm font-medium text-muted">
                {job.company_name}
              </p>
            </div>

            {salary ? (
              <span className="shrink-0 rounded-lg border border-teal-200/80 bg-brand-soft px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-teal-900">
                {salary}
              </span>
            ) : null}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted">
            {location ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                <span>{location}</span>
              </span>
            ) : null}
            <WorkModeBadge mode={job.work_mode} />
            <EmploymentTypeBadge type={job.employment_type} />
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
              <span>{formatRelativeTime(timestamp)}</span>
            </span>
          </div>

          {job.description ? (
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-stone-600">
              {job.description}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {visibleSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-subtle px-2 py-0.5 text-xs font-medium text-stone-700"
                >
                  {skill}
                </span>
              ))}
              {extraSkills > 0 ? (
                <span className="rounded-md bg-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-muted tabular-nums">
                  +{extraSkills}
                </span>
              ) : null}
            </div>

            {displayedSources.length > 0 ? (
              <div className="relative z-10 flex flex-wrap items-center gap-1.5">
                {displayedSources.map((source) => (
                  <PortalBadge
                    key={`${source.source}-${source.apply_url}`}
                    portal={source.source}
                    href={source.apply_url}
                    isActive={source.is_active}
                    onClick={(e) => e.stopPropagation()}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  )
}

import { Activity, BriefcaseBusiness, Layers } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useHealthz } from '@/hooks/useApi'

function HealthIndicator() {
  const { data, isLoading, isError } = useHealthz()

  let toneClass = 'border-stone-200 bg-stone-50 text-stone-600'
  let dotClass = 'bg-stone-400'
  let label = 'Checking API…'

  if (!isLoading) {
    if (isError || !data) {
      toneClass = 'border-red-200 bg-red-50 text-red-800'
      dotClass = 'bg-red-500'
      label = 'API Offline'
    } else if (data.status === 'ok') {
      toneClass = 'border-emerald-200 bg-emerald-50 text-emerald-800'
      dotClass = 'bg-emerald-500'
      label = 'API Online'
    } else {
      toneClass = 'border-amber-200 bg-amber-50 text-amber-800'
      dotClass = 'bg-amber-500'
      label = 'DB Error'
    }
  }

  return (
    <Link
      to="/crawlers"
      title={
        data && 'error' in data
          ? `Database error: ${data.error}`
          : 'View service and crawler health'
      }
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${toneClass}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
      <span>{label}</span>
    </Link>
  )
}

export function Header() {
  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
      isActive
        ? 'bg-teal-50 text-teal-800'
        : 'text-muted hover:bg-subtle hover:text-ink'
    }`

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white shadow-xs">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex items-baseline gap-2">
              <span translate="no" className="text-base font-bold tracking-tight text-ink">
                Loker
              </span>
              <span className="hidden text-xs font-medium text-muted sm:inline">
                Indonesia Tech Jobs
              </span>
            </span>
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1">
            <NavLink to="/" end className={navItemClass}>
              <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
              <span>Jobs</span>
            </NavLink>
            <NavLink to="/crawlers" className={navItemClass}>
              <Activity className="h-4 w-4" aria-hidden="true" />
              <span>Crawlers</span>
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <HealthIndicator />
        </div>
      </div>
    </header>
  )
}

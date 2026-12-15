import { ExternalLink } from 'lucide-react'
import { PORTAL_META } from '@/lib/format'
import type { Portal } from '@/types/api'

interface PortalBadgeProps {
  portal: Portal
  href?: string
  isActive?: boolean
  size?: 'sm' | 'md'
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void
}

export function PortalBadge({
  portal,
  href,
  isActive = true,
  size = 'sm',
  onClick,
}: PortalBadgeProps) {
  const meta = PORTAL_META[portal]
  const sizeClass =
    size === 'md' ? 'px-2.5 py-1 text-xs gap-1.5' : 'px-2 py-0.5 text-xs gap-1'

  const styleClass = isActive
    ? meta.badgeClass
    : 'bg-stone-100 text-stone-500 border-stone-200 line-through decoration-stone-400'

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        translate="no"
        className={`inline-flex items-center rounded-md border font-medium transition-colors hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-1 ${sizeClass} ${styleClass}`}
      >
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${isActive ? meta.dotClass : 'bg-stone-400'}`}
          aria-hidden="true"
        />
        <span>{meta.label}</span>
        <ExternalLink className="h-3 w-3 opacity-70" aria-hidden="true" />
      </a>
    )
  }

  return (
    <span
      translate="no"
      className={`inline-flex items-center rounded-md border font-medium ${sizeClass} ${styleClass}`}
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${isActive ? meta.dotClass : 'bg-stone-400'}`}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  )
}

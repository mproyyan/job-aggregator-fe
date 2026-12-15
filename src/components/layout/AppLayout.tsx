import { FileCode2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { API_BASE_URL, getOpenApiSpecUrl } from '@/lib/api'
import { Header } from './Header'

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none"
      >
        Skip to main content
      </a>

      <Header />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
      >
        {children}
      </main>

      <footer className="border-t border-hairline bg-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            Aggregating deduplicated tech listings from{' '}
            <span translate="no" className="font-medium text-ink">
              Dealls, Kalibrr, Glints &amp; JobStreet
            </span>
            .
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span translate="no" className="font-mono text-[11px] text-muted">
              API: {API_BASE_URL}
            </span>
            <a
              href={getOpenApiSpecUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
              OpenAPI Spec
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}

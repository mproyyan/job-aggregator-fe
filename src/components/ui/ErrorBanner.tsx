import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react'
import { API_BASE_URL, ApiError } from '@/lib/api'

interface ErrorBannerProps {
  error: unknown
  title?: string
  onRetry?: () => void
}

export function ErrorBanner({
  error,
  title = 'Unable to load data',
  onRetry,
}: ErrorBannerProps) {
  const isNetwork = error instanceof ApiError && error.isNetworkError
  const message =
    error instanceof Error
      ? error.message
      : 'An unexpected error occurred while communicating with the API.'

  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50/70 p-4 text-red-950 sm:flex-row sm:items-start sm:justify-between"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700">
          {isNetwork ? (
            <WifiOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="mt-1 text-sm text-red-900/85 break-words">{message}</p>
          {isNetwork ? (
            <p className="mt-1.5 text-xs text-red-800/80">
              Verify the Go backend is running at{' '}
              <code translate="no" className="rounded bg-red-100 px-1.5 py-0.5 font-mono">
                {API_BASE_URL}
              </code>{' '}
              or update <code translate="no" className="font-mono">VITE_API_BASE_URL</code>.
            </p>
          ) : null}
        </div>
      </div>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-900 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry
        </button>
      ) : null}
    </div>
  )
}

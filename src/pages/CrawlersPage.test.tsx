import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '@/App'
import type { CrawlerHealthResponse } from '@/types/api'

const CRAWLER_HEALTH_FIXTURE: CrawlerHealthResponse = {
  sidecar: { ok: true, version: '0.7.0' },
  portals: [
    {
      portal: 'dealls',
      total_runs_24h: 14,
      ok_runs_24h: 14,
      success_rate_24h: 100,
      last_status: 'ok',
      last_tier: 1,
      heal_count_24h: 0,
      drift_count_24h: 0,
      rate_limit_count_24h: 0,
      last_duration_ms: 412,
      last_run_at: '2026-12-15T07:05:00Z',
    },
    {
      portal: 'kalibrr',
      total_runs_24h: 10,
      ok_runs_24h: 9,
      success_rate_24h: 90,
      last_status: 'rate',
      last_tier: 2,
      heal_count_24h: 1,
      drift_count_24h: 0,
      rate_limit_count_24h: 1,
      last_duration_ms: 820,
      last_run_at: '2026-12-15T07:00:00Z',
    },
    {
      portal: 'glints',
      total_runs_24h: 8,
      ok_runs_24h: 8,
      success_rate_24h: 100,
      last_status: 'ok',
      last_tier: 1,
      heal_count_24h: 0,
      drift_count_24h: 0,
      rate_limit_count_24h: 0,
      last_duration_ms: 355,
      last_run_at: '2026-12-15T06:55:00Z',
    },
    {
      portal: 'jobstreet',
      total_runs_24h: 6,
      ok_runs_24h: 5,
      success_rate_24h: 83.3,
      last_status: 'drift',
      last_tier: 2,
      heal_count_24h: 1,
      drift_count_24h: 1,
      rate_limit_count_24h: 0,
      last_duration_ms: 1240,
      last_run_at: '2026-12-15T06:40:00Z',
    },
  ],
}

function renderCrawlersApp() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/crawlers']}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('CrawlersPage integration', () => {
  afterEach(() => {
    window.sessionStorage.clear()
    vi.restoreAllMocks()
  })

  it('renders sidecar, portal health cards, and triggers crawls', async () => {
    const user = userEvent.setup()

    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)

        if (url.endsWith('/healthz')) {
          return new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
        }
        if (url.endsWith('/api/health/crawlers')) {
          return new Response(JSON.stringify(CRAWLER_HEALTH_FIXTURE), {
            status: 200,
          })
        }
        if (url.endsWith('/api/crawls/trigger') && init?.method === 'POST') {
          const body = JSON.parse(String(init.body)) as { portal?: string }
          const portals =
            body.portal === 'all'
              ? ['dealls', 'kalibrr', 'glints', 'jobstreet']
              : [body.portal]
          return new Response(JSON.stringify({ status: 'queued', portals }), {
            status: 202,
          })
        }
        return new Response('{}', { status: 404 })
      },
    )

    vi.stubGlobal('fetch', fetchMock)

    renderCrawlersApp()

    expect(await screen.findByText('v0.7.0')).toBeInTheDocument()
    expect(screen.getByText('Dealls')).toBeInTheDocument()
    expect(screen.getByText('Kalibrr')).toBeInTheDocument()
    expect(screen.getByText('Glints')).toBeInTheDocument()
    expect(screen.getByText('JobStreet')).toBeInTheDocument()
    expect(screen.getByText('36 / 38 successful')).toBeInTheDocument()

    // Trigger single portal (Dealls is first card)
    const triggerButtons = screen.getAllByRole('button', {
      name: 'Trigger Crawl',
    })
    await user.click(triggerButtons[0])

    expect(await screen.findByText('Crawl seed queued')).toBeInTheDocument()
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === 'P' &&
          element.textContent === 'Enqueued portals: Dealls.',
      ),
    ).toBeInTheDocument()

    // Trigger all portals
    await user.click(
      screen.getByRole('button', { name: 'Trigger All Portals' }),
    )

    await waitFor(() => {
      expect(
        screen.getByText(
          (_, element) =>
            element?.tagName === 'P' &&
            element.textContent ===
              'Enqueued portals: Dealls, Kalibrr, Glints, JobStreet.',
        ),
      ).toBeInTheDocument()
    })
  })

  it('sends entered trigger API key via X-API-Key header', async () => {
    const user = userEvent.setup()
    let capturedApiKey: string | null = null

    const fetchMock = vi.fn(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)
        if (url.endsWith('/healthz')) {
          return new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
        }
        if (url.endsWith('/api/health/crawlers')) {
          return new Response(JSON.stringify(CRAWLER_HEALTH_FIXTURE), {
            status: 200,
          })
        }
        if (url.endsWith('/api/crawls/trigger') && init?.method === 'POST') {
          const headers = new Headers(init.headers)
          capturedApiKey = headers.get('X-API-Key')
          return new Response(
            JSON.stringify({ status: 'queued', portals: ['dealls'] }),
            { status: 202 },
          )
        }
        return new Response('{}', { status: 404 })
      },
    )

    vi.stubGlobal('fetch', fetchMock)
    renderCrawlersApp()

    const keyInput = await screen.findByLabelText('Crawl trigger API key')
    await user.type(keyInput, 'shared-prod-key')

    const triggerButtons = screen.getAllByRole('button', {
      name: 'Trigger Crawl',
    })
    await user.click(triggerButtons[0])

    expect(await screen.findByText('Crawl seed queued')).toBeInTheDocument()
    expect(capturedApiKey).toBe('shared-prod-key')
  })
})

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '@/App'
import type { CanonicalJob, ListJobsResponse } from '@/types/api'

const SAMPLE_JOB: CanonicalJob = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  title: 'Senior Backend Engineer (Golang)',
  company_name: 'PT TOG Indonesia',
  city: 'Jakarta Pusat',
  country: 'Indonesia',
  work_mode: 'hybrid',
  employment_type: 'full_time',
  salary_min: 12_000_000,
  salary_max: 18_000_000,
  salary_currency: 'IDR',
  description: 'Build scalable Go APIs and PostgreSQL services.',
  skills: ['Golang', 'PostgreSQL', 'Docker'],
  published_at: '2026-12-14T08:30:00Z',
  is_active: true,
  created_at: '2026-12-15T06:00:00Z',
  updated_at: '2026-12-15T07:00:00Z',
  sources: [
    {
      source: 'dealls',
      apply_url: 'https://dealls.com/loker/backend-developer-golang',
      is_active: true,
      last_seen_at: '2026-12-15T07:04:41Z',
    },
  ],
}

const FULL_JOB_DETAIL: CanonicalJob = {
  ...SAMPLE_JOB,
  description:
    'Full untruncated job description.\n\nResponsibilities include distributed Go services and Kafka pipelines.',
}

function renderJobsApp(initialEntry = '/') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('JobsPage integration', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders job listings, applies search & filters, and opens detail drawer', async () => {
    const user = userEvent.setup()

    const listResponse: ListJobsResponse = {
      data: [SAMPLE_JOB],
      meta: { page: 1, limit: 20, total: 1, total_pages: 1 },
    }

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString()

      if (url.endsWith('/healthz')) {
        return new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
      }
      if (url.includes(`/api/jobs/${SAMPLE_JOB.id}`)) {
        return new Response(JSON.stringify(FULL_JOB_DETAIL), { status: 200 })
      }
      if (url.includes('/api/jobs')) {
        return new Response(JSON.stringify(listResponse), { status: 200 })
      }
      return new Response('{}', { status: 404 })
    })

    vi.stubGlobal('fetch', fetchMock)

    renderJobsApp()

    expect(
      await screen.findByText('Senior Backend Engineer (Golang)'),
    ).toBeInTheDocument()
    expect(screen.getByText('Rp 12 jt – Rp 18 jt /bln')).toBeInTheDocument()
    expect(screen.getByText('PT TOG Indonesia')).toBeInTheDocument()

    // Search via search bar
    const searchInput = screen.getByLabelText('Search job title, skill, or company')
    await user.type(searchInput, 'golang')
    await user.click(screen.getByRole('button', { name: 'Search Jobs' }))

    await waitFor(() => {
      expect(
        fetchMock.mock.calls.some(([callUrl]) =>
          String(callUrl).includes('/api/jobs?q=golang'),
        ),
      ).toBe(true)
    })

    // Toggle Remote work mode filter
    await user.click(screen.getByRole('button', { name: 'Remote' }))
    await waitFor(() => {
      expect(
        fetchMock.mock.calls.some(([callUrl]) =>
          String(callUrl).includes('/api/jobs?q=golang&work_mode=remote'),
        ),
      ).toBe(true)
    })

    // Click job title to open detail drawer
    await user.click(
      screen.getByRole('button', { name: 'Senior Backend Engineer (Golang)' }),
    )

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(
      await screen.findByText(/Full untruncated job description/),
    ).toBeInTheDocument()
  })

  it('renders empty state when zero jobs match', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.endsWith('/healthz')) {
          return new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
        }
        return new Response(
          JSON.stringify({
            data: [],
            meta: { page: 1, limit: 20, total: 0, total_pages: 0 },
          }),
          { status: 200 },
        )
      }),
    )

    renderJobsApp('/?q=rust')

    expect(await screen.findByText('No matching jobs found')).toBeInTheDocument()
  })

  it('shows offline error banner when API is unreachable', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('Failed to fetch')),
    )

    renderJobsApp()

    expect(
      await screen.findByText('Unable to fetch job listings'),
    ).toBeInTheDocument()
    expect(screen.getByText('API Offline')).toBeInTheDocument()
  })
})

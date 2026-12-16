import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  API_BASE_URL,
  ApiError,
  getCrawlerHealth,
  getHealthz,
  getJobById,
  listJobs,
  triggerCrawl,
} from './api'

describe('api client', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('serializes /api/jobs query parameters and normalizes nullable arrays', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [
            {
              id: '550e8400-e29b-41d4-a716-446655440000',
              title: 'Backend Engineer',
              company_name: 'PT Contoh',
              country: 'Indonesia',
              work_mode: 'hybrid',
              employment_type: 'full_time',
              salary_currency: 'IDR',
              skills: null,
              is_active: true,
              created_at: '2026-12-15T06:00:00Z',
              updated_at: '2026-12-15T07:00:00Z',
              sources: null,
            },
          ],
          meta: { page: 1, limit: 20, total: 1, total_pages: 1 },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    const result = await listJobs({
      q: 'golang',
      work_mode: 'hybrid',
      min_salary: 12_000_000,
      city: '   ',
    })

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/api/jobs?q=golang&work_mode=hybrid&min_salary=12000000`,
      { signal: undefined },
    )
    expect(result.data[0].skills).toEqual([])
    expect(result.data[0].sources).toEqual([])
  })

  it('parses structured 503 healthz response without throwing', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ status: 'error', error: 'database unavailable' }),
          { status: 503, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    )

    const health = await getHealthz()
    expect(health).toEqual({ status: 'error', error: 'database unavailable' })
  })

  it('throws ApiError with server message on 404 from /api/jobs/{id}', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ message: 'job not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    await expect(
      getJobById('550e8400-e29b-41d4-a716-446655440000'),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      message: 'job not found',
      isNetworkError: false,
    })
  })

  it('throws network ApiError when fetch rejects', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(new TypeError('Failed to fetch')),
    )

    await expect(getCrawlerHealth()).rejects.toBeInstanceOf(ApiError)
    await expect(getCrawlerHealth()).rejects.toMatchObject({
      isNetworkError: true,
      status: 0,
    })
  })

  it('posts crawl trigger and returns 202 payload', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ status: 'queued', portals: ['dealls'] }),
        { status: 202, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    const response = await triggerCrawl('dealls')
    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/api/crawls/trigger`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ portal: 'dealls' }),
    })
    expect(response).toEqual({ status: 'queued', portals: ['dealls'] })
  })

  it('sends X-API-Key header when apiKey is provided to triggerCrawl', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ status: 'queued', portals: ['kalibrr'] }),
        { status: 202, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)

    await triggerCrawl('kalibrr', '  my-secret-key  ')
    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/api/crawls/trigger`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': 'my-secret-key',
      },
      body: JSON.stringify({ portal: 'kalibrr' }),
    })
  })
})

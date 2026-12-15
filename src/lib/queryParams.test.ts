import { describe, expect, it } from 'vitest'
import {
  countActiveFilters,
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  parseJobsSearchParams,
  serializeJobsSearchParams,
} from './queryParams'

describe('queryParams', () => {
  it('parses valid params and strips invalid enums or out-of-range numbers', () => {
    const search = new URLSearchParams(
      'q=golang&city=Jakarta%20Selatan&work_mode=invalid&employment_type=full_time&min_salary=10000000&source=dealls&days=7&page=2&limit=500',
    )

    const parsed = parseJobsSearchParams(search)

    expect(parsed).toEqual({
      q: 'golang',
      city: 'Jakarta Selatan',
      work_mode: undefined,
      employment_type: 'full_time',
      min_salary: 10_000_000,
      source: 'dealls',
      days: 7,
      page: 2,
      limit: 100,
    })
  })

  it('serializes params cleanly while omitting default page and limit', () => {
    const qs = serializeJobsSearchParams({
      q: '  backend  ',
      work_mode: 'remote',
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
    })

    expect(qs.toString()).toBe('q=backend&work_mode=remote')
  })

  it('counts active non-pagination filters accurately', () => {
    expect(
      countActiveFilters({
        page: 3,
        limit: 50,
      }),
    ).toBe(0)

    expect(
      countActiveFilters({
        q: 'react',
        city: 'Bandung',
        work_mode: 'hybrid',
        min_salary: 12_000_000,
        page: 2,
      }),
    ).toBe(4)
  })
})

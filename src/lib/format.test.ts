import { describe, expect, it } from 'vitest'
import {
  formatDuration,
  formatRelativeTime,
  formatSalary,
  getCompanyInitials,
} from './format'

describe('formatSalary', () => {
  it('formats IDR salary ranges in millions', () => {
    expect(formatSalary(12_000_000, 18_000_000, 'IDR')).toBe(
      'Rp 12 jt – Rp 18 jt /bln',
    )
    expect(formatSalary(12_500_000, 15_000_000, 'IDR')).toBe(
      'Rp 12.5 jt – Rp 15 jt /bln',
    )
  })

  it('formats single-sided and equal IDR salaries', () => {
    expect(formatSalary(10_000_000, undefined, 'IDR')).toBe('From Rp 10 jt /bln')
    expect(formatSalary(undefined, 20_000_000, 'IDR')).toBe('Up to Rp 20 jt /bln')
    expect(formatSalary(15_000_000, 15_000_000, 'IDR')).toBe('Rp 15 jt /bln')
  })

  it('formats sub-million IDR and non-IDR currencies', () => {
    expect(formatSalary(800_000, 950_000, 'IDR')).toBe(
      'Rp 800.000 – Rp 950.000 /bln',
    )
    expect(formatSalary(4000, 6000, 'USD')).toBe('$4,000 – $6,000 /mo')
  })

  it('returns null when no positive salary bounds are provided', () => {
    expect(formatSalary()).toBeNull()
    expect(formatSalary(0, 0, 'IDR')).toBeNull()
  })
})

describe('formatRelativeTime', () => {
  const now = Date.parse('2026-12-15T12:00:00Z')

  it('formats seconds, minutes, hours, and days concisely', () => {
    expect(formatRelativeTime('2026-12-15T11:59:30Z', now)).toBe('Just now')
    expect(formatRelativeTime('2026-12-15T11:45:00Z', now)).toBe('15m ago')
    expect(formatRelativeTime('2026-12-15T09:00:00Z', now)).toBe('3h ago')
    expect(formatRelativeTime('2026-12-12T12:00:00Z', now)).toBe('3d ago')
  })

  it('falls back gracefully on missing or invalid dates', () => {
    expect(formatRelativeTime(undefined, now)).toBe('Unknown')
    expect(formatRelativeTime('not-a-date', now)).toBe('Unknown')
  })
})

describe('formatDuration', () => {
  it('formats milliseconds and seconds', () => {
    expect(formatDuration(412)).toBe('412 ms')
    expect(formatDuration(1450)).toBe('1.45 s')
    expect(formatDuration(2000)).toBe('2 s')
  })
})

describe('getCompanyInitials', () => {
  it('strips Indonesian company prefixes and picks initials', () => {
    expect(getCompanyInitials('PT TOG Indonesia')).toBe('TI')
    expect(getCompanyInitials('CV Maju Jaya')).toBe('MJ')
    expect(getCompanyInitials('Gojek')).toBe('GO')
    expect(getCompanyInitials('')).toBe('?')
  })
})

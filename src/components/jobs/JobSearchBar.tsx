import { MapPin, Search, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'

const CITY_SUGGESTIONS = [
  'Jakarta Selatan',
  'Jakarta Pusat',
  'Bandung',
  'Yogyakarta',
  'Surabaya',
  'Bali',
]

interface JobSearchBarProps {
  q?: string
  city?: string
  onSubmit: (values: { q?: string; city?: string }) => void
}

export function JobSearchBar({ q = '', city = '', onSubmit }: JobSearchBarProps) {
  const [queryText, setQueryText] = useState(q)
  const [cityText, setCityText] = useState(city)

  useEffect(() => {
    setQueryText(q)
  }, [q])

  useEffect(() => {
    setCityText(city)
  }, [city])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit({
      q: queryText.trim() || undefined,
      city: cityText.trim() || undefined,
    })
  }

  const clearQuery = () => {
    setQueryText('')
    onSubmit({
      q: undefined,
      city: cityText.trim() || undefined,
    })
  }

  const clearCity = () => {
    setCityText('')
    onSubmit({
      q: queryText.trim() || undefined,
      city: undefined,
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Search tech jobs"
      className="rounded-xl border border-hairline bg-surface p-2 shadow-2xs"
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative flex flex-1 items-center">
          <label htmlFor="job-search-q" className="sr-only">
            Search job title, skill, or company
          </label>
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <input
            id="job-search-q"
            name="q"
            type="search"
            autoComplete="off"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder='Search role, skill, or "data engineer"…'
            className="h-10 w-full rounded-lg bg-transparent pl-9 pr-8 text-sm text-ink placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          />
          {queryText ? (
            <button
              type="button"
              onClick={clearQuery}
              aria-label="Clear search query"
              className="absolute right-2 rounded p-1 text-stone-400 hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="hidden h-6 w-px bg-hairline md:block" aria-hidden="true" />

        <div className="relative flex items-center md:w-64">
          <label htmlFor="job-search-city" className="sr-only">
            City
          </label>
          <MapPin
            className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <input
            id="job-search-city"
            name="city"
            type="text"
            autoComplete="off"
            list="id-city-suggestions"
            value={cityText}
            onChange={(e) => setCityText(e.target.value)}
            placeholder="City (e.g. Jakarta Selatan)…"
            className="h-10 w-full rounded-lg bg-transparent pl-9 pr-8 text-sm text-ink placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
          />
          <datalist id="id-city-suggestions">
            {CITY_SUGGESTIONS.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
          {cityText ? (
            <button
              type="button"
              onClick={clearCity}
              aria-label="Clear city filter"
              className="absolute right-2 rounded p-1 text-stone-400 hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <button
          type="submit"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          Search Jobs
        </button>
      </div>
    </form>
  )
}

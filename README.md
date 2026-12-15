# Loker — Indonesia Tech Job Aggregator Frontend

React + TypeScript + Vite + Tailwind CSS v4 frontend for the Indonesia Tech/IT Job Portal Aggregator defined in [`api/openapi.yaml`](./api/openapi.yaml).

Collects and presents deduplicated canonical job listings from **Dealls**, **Kalibrr**, **Glints**, and **JobStreet**, along with live service readiness and crawler telemetry.

## Features

- **Job Explorer (`/`)**
  - Full-text search (`q`) supporting PostgreSQL `websearch_to_tsquery` syntax and city filter (`city`)
  - URL-synchronized filters: `work_mode`, `employment_type`, `source`, `min_salary` (IDR/month), `days`, `page`, and `limit`
  - Dismissible active filter chips and numbered pagination
  - Job cards with company logo fallback, formatted IDR salary ranges, skills, and direct active portal apply links
  - Slide-over detail drawer preview (`Esc` to close) and shareable standalone detail route (`/jobs/:id`)
- **Job Detail (`/jobs/:id`)**
  - Full untruncated description, skills, active portal apply CTAs, and complete source link history (active and historical)
- **Crawler Health & Control Center (`/crawlers`)**
  - Live `/healthz` service & PostgreSQL readiness card
  - `api-anything` sidecar health & version card
  - Per-portal 24-hour metrics (`total_runs_24h`, `ok_runs_24h`, `success_rate_24h`, `last_status`, `last_tier`, `last_duration_ms`, `heal_count_24h`, `drift_count_24h`, `rate_limit_count_24h`, `last_run_at`)
  - On-demand crawl triggers for individual portals or all 4 portals (`POST /api/crawls/trigger`)

## Tech Stack

- **React 19** & **TypeScript**
- **Vite 6** + **Tailwind CSS v4** (`@tailwindcss/vite`)
- **TanStack Query v5** for caching, background polling, and mutations
- **React Router v7** for URL-driven state and routing
- **Lucide React** for crisp UI icons
- **Vitest** + **React Testing Library** for unit and integration tests

## Configuration

Copy `.env.example` to `.env` if your Go backend runs on a custom origin:

```bash
cp .env.example .env
```

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8080` | Base URL of the Job Aggregator Go backend |

## Scripts

```bash
npm install         # Install dependencies
npm run dev         # Start Vite dev server (http://localhost:5173)
npm run typecheck   # Run TypeScript type checking (tsc --noEmit)
npm test            # Run Vitest unit and integration tests
npm run build       # Typecheck and build production bundle to dist/
npm run preview     # Preview production build locally
```

## API Endpoint Mapping

| Endpoint | Client Function | Used In |
| --- | --- | --- |
| `GET /healthz` | `getHealthz` | Header status indicator, `CrawlersPage` |
| `GET /api/jobs` | `listJobs` | `JobsPage` |
| `GET /api/jobs/{id}` | `getJobById` | `JobDetailDrawer`, `JobDetailPage` |
| `GET /api/health/crawlers` | `getCrawlerHealth` | `CrawlersPage` |
| `POST /api/crawls/trigger` | `triggerCrawl` | `CrawlersPage` |
| `GET /openapi.yaml` | `getOpenApiSpecUrl` | Footer & `CrawlersPage` links |

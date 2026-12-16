import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  getCrawlerHealth,
  getHealthz,
  getJobById,
  listJobs,
  triggerCrawl,
} from '@/lib/api'
import type { JobsQueryParams, Portal } from '@/types/api'

export const queryKeys = {
  healthz: ['healthz'] as const,
  jobs: {
    all: ['jobs'] as const,
    list: (params: JobsQueryParams) => ['jobs', 'list', params] as const,
    detail: (id: string) => ['jobs', 'detail', id] as const,
  },
  crawlers: {
    health: ['crawlers', 'health'] as const,
  },
}

export function useHealthz() {
  return useQuery({
    queryKey: queryKeys.healthz,
    queryFn: ({ signal }) => getHealthz(signal),
    refetchInterval: 30_000,
    retry: false,
    staleTime: 15_000,
  })
}

export function useJobs(params: JobsQueryParams) {
  return useQuery({
    queryKey: queryKeys.jobs.list(params),
    queryFn: ({ signal }) => listJobs(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  })
}

export function useJobDetail(id?: string | null) {
  return useQuery({
    queryKey: queryKeys.jobs.detail(id ?? ''),
    queryFn: ({ signal }) => getJobById(id!, signal),
    enabled: Boolean(id),
    staleTime: 60_000,
  })
}

export function useCrawlerHealth() {
  return useQuery({
    queryKey: queryKeys.crawlers.health,
    queryFn: ({ signal }) => getCrawlerHealth(signal),
    refetchInterval: 15_000,
    staleTime: 10_000,
  })
}

export interface TriggerCrawlVariables {
  portal?: Portal | 'all'
  apiKey?: string
}

export function useTriggerCrawl() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: Portal | 'all' | TriggerCrawlVariables = 'all') => {
      if (typeof input === 'string') {
        return triggerCrawl(input)
      }
      return triggerCrawl(input.portal ?? 'all', input.apiKey)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.crawlers.health })
    },
  })
}

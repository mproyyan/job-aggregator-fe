export function JobCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse rounded-xl border border-hairline bg-surface p-5"
    >
      <div className="flex items-start gap-4">
        <div className="h-11 w-11 shrink-0 rounded-xl bg-stone-200/70" />
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="h-4 w-56 rounded bg-stone-200/80" />
              <div className="h-3.5 w-36 rounded bg-stone-200/60" />
            </div>
            <div className="h-6 w-28 rounded-lg bg-stone-200/70" />
          </div>
          <div className="flex gap-2">
            <div className="h-5 w-24 rounded bg-stone-200/60" />
            <div className="h-5 w-16 rounded bg-stone-200/60" />
            <div className="h-5 w-20 rounded bg-stone-200/60" />
          </div>
          <div className="space-y-1.5">
            <div className="h-3.5 w-full rounded bg-stone-200/50" />
            <div className="h-3.5 w-4/5 rounded bg-stone-200/50" />
          </div>
        </div>
      </div>
    </div>
  )
}

import { Skeleton } from "@/components/ui/skeleton";

function FilaPaqueteSkeleton() {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 rounded-lg border border-border bg-background px-3 py-2">
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <Skeleton className="size-8 shrink-0 rounded-md" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-4 w-48 max-w-full" />
          <Skeleton className="h-3 w-36 max-w-full bg-muted/70" />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Skeleton className="h-3 w-14 bg-muted/70" />
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
    </li>
  );
}

export default function Loading() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-6">
      <span className="sr-only">Cargando paquete de investigación…</span>

      <div aria-hidden="true" className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-8 w-64 max-w-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-3 w-32 bg-muted/70" />
          </div>
          <Skeleton className="h-4 w-full max-w-xl bg-muted/70" />
        </div>

        <div className="flex flex-col gap-2 rounded-xl bg-status-warning px-4 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="flex flex-1 items-start gap-2">
            <Skeleton className="mt-0.5 size-4 shrink-0 rounded-full bg-card/80" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-full max-w-lg bg-card/80" />
              <Skeleton className="h-4 w-2/3 max-w-sm bg-card/80" />
            </div>
          </div>
          <Skeleton className="h-4 w-32 shrink-0 bg-card/80" />
        </div>

        <section className="space-y-5 rounded-xl border border-border bg-card p-4 shadow-card sm:p-6">
          <div className="space-y-1.5">
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-3 w-72 max-w-full bg-muted/70" />
          </div>

          <div className="space-y-3">
            <Skeleton className="h-3 w-44 bg-muted/70" />
            <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-secondary/40 p-3 sm:p-4">
              <Skeleton className="size-9 shrink-0 rounded-md" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-full max-w-md bg-muted/70" />
              </div>
            </div>

            {Array.from({ length: 2 }).map((_, indice) => (
              <div key={indice} className="space-y-2">
                <div className="flex items-center gap-1.5">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-28 bg-muted/70" />
                </div>
                <ul className="space-y-1.5">
                  <FilaPaqueteSkeleton />
                  <FilaPaqueteSkeleton />
                </ul>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-border bg-muted/20 px-4 py-3">
            <Skeleton className="h-4 w-80 max-w-full bg-muted/70" />
          </div>

          <Skeleton className="h-3 w-full max-w-md bg-muted/70" />

          <div className="flex flex-wrap items-start gap-3">
            <Skeleton className="h-11 w-56 rounded-lg" />
            <Skeleton className="h-11 w-44 rounded-lg" />
          </div>
        </section>
      </div>
    </div>
  );
}

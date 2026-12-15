import { Skeleton } from "@/components/ui/skeleton";

function TarjetaActorSkeleton() {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-24 bg-muted/70" />
        </div>
        <Skeleton className="h-6 w-24 shrink-0 rounded-full" />
      </div>

      <div className="space-y-2 rounded-lg border border-border bg-muted/20 p-3">
        {Array.from({ length: 3 }).map((_, indice) => (
          <div key={indice} className="flex items-center gap-2">
            <Skeleton className="size-4 shrink-0 rounded-full" />
            <Skeleton className="h-3 w-32 bg-muted/70" />
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex justify-between gap-3">
          <Skeleton className="h-3 w-16 bg-muted/70" />
          <Skeleton className="h-3 w-24" />
        </div>
        <div className="flex justify-between gap-3">
          <Skeleton className="h-3 w-16 bg-muted/70" />
          <Skeleton className="h-3 w-32" />
        </div>
      </div>

      <Skeleton className="h-3 w-44 bg-muted/70" />
      <Skeleton className="h-11 w-full rounded-lg" />
    </section>
  );
}

export default function Loading() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-8">
      <span className="sr-only">Cargando expediente…</span>

      <div aria-hidden="true" className="space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Skeleton className="h-8 w-40" />
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-6 w-36 rounded-full" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-9 w-44 rounded-lg" />
              <Skeleton className="h-9 w-24 rounded-lg" />
            </div>
          </div>
          <Skeleton className="h-4 w-48 bg-muted/70" />
        </div>

        <section className="space-y-5 rounded-xl border border-border bg-card p-4 shadow-card sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-4 w-72 max-w-full bg-muted/70" />
            </div>
            <Skeleton className="h-8 w-28 rounded-lg" />
          </div>

          <div className="hidden gap-4 lg:grid lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, indice) => (
              <div key={indice} className="space-y-2 text-center">
                <Skeleton className="mx-auto size-9 rounded-full" />
                <Skeleton className="mx-auto h-3 w-20 bg-muted/70" />
              </div>
            ))}
          </div>
          <div className="space-y-3 lg:hidden">
            {Array.from({ length: 3 }).map((_, indice) => (
              <div key={indice} className="flex items-center gap-3">
                <Skeleton className="size-9 shrink-0 rounded-full" />
                <Skeleton className="h-4 w-40" />
              </div>
            ))}
          </div>

          <Skeleton className="h-10 w-full rounded-lg" />

          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <Skeleton className="h-px flex-1" />
              <Skeleton className="h-3 w-28 bg-muted/70" />
              <Skeleton className="h-px flex-1" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {Array.from({ length: 3 }).map((_, indice) => (
                <div
                  key={indice}
                  className="space-y-2 rounded-lg border border-border bg-muted/20 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <Skeleton className="h-3 w-16 bg-muted/70" />
                      <Skeleton className="h-4 w-28" />
                    </div>
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                  <Skeleton className="h-1.5 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <Skeleton className="h-9 w-full rounded-lg" />
            <div className="flex gap-2">
              <Skeleton className="h-10 w-36 rounded-lg" />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="space-y-1.5">
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-4 w-80 max-w-full bg-muted/70" />
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, indice) => (
              <TarjetaActorSkeleton key={indice} />
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)] lg:items-start">
          <section className="rounded-xl border border-border bg-card p-4 shadow-card sm:p-6">
            <Skeleton className="h-6 w-56" />
            <div className="mt-4 grid gap-4 rounded-lg border border-border bg-secondary/40 p-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-36 bg-muted/70" />
                <Skeleton className="h-8 w-32" />
              </div>
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-40 bg-muted/70" />
                <Skeleton className="h-8 w-32" />
              </div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 8 }).map((_, indice) => (
                <div
                  key={indice}
                  className={indice === 7 ? "space-y-1.5 xl:col-span-2" : "space-y-1.5"}
                >
                  <Skeleton className="h-3 w-24 bg-muted/70" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-card sm:p-6">
            <div className="space-y-1.5">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-56 max-w-full bg-muted/70" />
            </div>
            <Skeleton className="h-24 w-full rounded-lg" />
            <Skeleton className="h-10 w-32 rounded-lg" />
          </section>
        </div>

        <section className="space-y-4">
          <div className="space-y-1.5">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-64 max-w-full bg-muted/70" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, indice) => (
              <div key={indice} className="flex gap-3">
                <Skeleton className="mt-1 size-4 shrink-0 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-3 w-64 max-w-full bg-muted/70" />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

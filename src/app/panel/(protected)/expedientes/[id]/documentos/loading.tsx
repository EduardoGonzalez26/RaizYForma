import { Skeleton } from "@/components/ui/skeleton";

function FilaDocumentoSkeleton() {
  return (
    <li className="space-y-2 rounded-lg border border-border bg-muted/30 p-3 sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-4 w-48 max-w-full" />
          <Skeleton className="h-3 w-64 max-w-full bg-muted/70" />
        </div>
        <Skeleton className="h-6 w-24 shrink-0 rounded-full" />
      </div>
      <div className="flex items-start gap-2.5 rounded-md border border-border bg-card p-2.5">
        <Skeleton className="size-8 shrink-0 rounded-md" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-4 w-44 max-w-full" />
          <Skeleton className="h-3 w-32 bg-muted/70" />
        </div>
      </div>
    </li>
  );
}

function FilaRequisitoSkeleton() {
  return (
    <li className="flex items-center justify-between gap-2 rounded-md border border-border/70 px-3 py-2">
      <div className="min-w-0 flex-1 space-y-1.5">
        <Skeleton className="h-4 w-40 max-w-full" />
        <Skeleton className="h-3 w-52 max-w-full bg-muted/70" />
      </div>
      <Skeleton className="h-5 w-20 shrink-0 rounded-full" />
    </li>
  );
}

export default function Loading() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-8">
      <span className="sr-only">Cargando revisión de documentos…</span>

      <div aria-hidden="true" className="space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1.5">
              <Skeleton className="h-8 w-44" />
              <Skeleton className="h-4 w-72 max-w-full bg-muted/70" />
            </div>
            <Skeleton className="h-9 w-32 rounded-lg" />
          </div>
        </div>

        <section className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-card">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Skeleton className="h-4 w-64 max-w-full" />
              <Skeleton className="h-3 w-10 bg-muted/70" />
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
          </div>

          <div className="flex flex-col gap-3 border-t border-border pt-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {["w-16", "w-20", "w-24", "w-28", "w-24"].map((ancho, indice) => (
                <Skeleton key={indice} className={`h-8 rounded-full ${ancho}`} />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-3 w-10 bg-muted/70" />
              {["w-16", "w-20", "w-20"].map((ancho, indice) => (
                <Skeleton key={indice} className={`h-8 rounded-full ${ancho}`} />
              ))}
            </div>
          </div>
        </section>

        {Array.from({ length: 2 }).map((_, indice) => (
          <section
            key={indice}
            className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-card sm:p-6"
          >
            <div className="space-y-1.5">
              <Skeleton className="h-6 w-64 max-w-full" />
              <Skeleton className="h-3 w-32 bg-muted/70" />
              <Skeleton className="h-4 w-72 max-w-full bg-muted/70" />
            </div>
            <ul className="space-y-3">
              <FilaDocumentoSkeleton />
              {indice === 0 ? (
                <>
                  <FilaDocumentoSkeleton />
                  <FilaRequisitoSkeleton />
                </>
              ) : (
                <>
                  <FilaRequisitoSkeleton />
                  <FilaRequisitoSkeleton />
                </>
              )}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

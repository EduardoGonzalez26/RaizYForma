import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";

function CampoFormularioSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-2", className)}>
      <Skeleton className="h-3 w-28" />
      <Skeleton className="h-11 w-full rounded-lg md:h-10" />
    </div>
  );
}

export default function Loading() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-6">
      <span className="sr-only">Cargando formulario de nuevo expediente…</span>

      <div aria-hidden="true" className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-8 w-60" />
          <Skeleton className="h-4 w-full max-w-xl bg-muted/70" />
        </div>

        <div className="space-y-8 pb-4">
          <section className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-card sm:p-6">
            <div className="space-y-1.5">
              <Skeleton className="h-6 w-56" />
              <Skeleton className="h-4 w-72 bg-muted/70" />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {Array.from({ length: 8 }).map((_, indice) => (
                <CampoFormularioSkeleton key={indice} />
              ))}
              <div className="flex h-full flex-col gap-3 rounded-xl border border-primary/15 bg-secondary/60 p-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-40 bg-muted/70" />
                <Skeleton className="mt-1 h-8 w-32" />
                <Skeleton className="h-3 w-36 bg-muted/70" />
              </div>
            </div>

            <div className="space-y-4 rounded-xl border border-border bg-muted/40 p-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-5 rounded-sm" />
                <Skeleton className="h-4 w-56" />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <CampoFormularioSkeleton className="md:col-span-2" />
                <CampoFormularioSkeleton />
                <CampoFormularioSkeleton />
              </div>
            </div>

            <div className="space-y-2 border-t border-border pt-4">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-20 w-full rounded-lg" />
            </div>
          </section>

          {Array.from({ length: 3 }).map((_, indice) => (
            <section
              key={indice}
              className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-card sm:p-6"
            >
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-32 bg-muted/70" />
                <Skeleton className="h-6 w-64" />
                <Skeleton className="h-4 w-80 max-w-full bg-muted/70" />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <CampoFormularioSkeleton />
                <CampoFormularioSkeleton />
                <CampoFormularioSkeleton />
                <CampoFormularioSkeleton />
              </div>
            </section>
          ))}

          <div className="sticky bottom-0 z-20 -mx-4 border-t border-border bg-card/95 px-4 py-3 shadow-bar backdrop-blur sm:-mx-6 sm:px-6 sm:py-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-56 bg-muted/70" />
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Skeleton className="h-11 w-full rounded-lg sm:h-10 sm:w-24" />
                <Skeleton className="h-11 w-full rounded-lg sm:w-56" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

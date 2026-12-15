import { Skeleton } from "@/components/ui/skeleton";

function FilaMatrizSkeleton() {
  return (
    <tr className="border-b border-border last:border-0">
      <td className="px-4 py-3">
        <Skeleton className="h-4 w-40" />
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-8 rounded-md" />
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-8 rounded-md" />
        </div>
      </td>
    </tr>
  );
}

function TarjetaRangoSkeleton() {
  return (
    <li className="space-y-3 p-4">
      <Skeleton className="h-4 w-44" />
      <div className="space-y-2">
        {Array.from({ length: 2 }).map((_, indice) => (
          <div key={indice} className="flex items-center justify-between gap-3">
            <div className="space-y-1.5">
              <Skeleton className="h-3 w-16 bg-muted/70" />
              <Skeleton className="h-6 w-28" />
            </div>
            <Skeleton className="h-11 w-16 rounded-lg" />
          </div>
        ))}
      </div>
    </li>
  );
}

export default function Loading() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-6">
      <span className="sr-only">Cargando tabulador de póliza…</span>

      <div aria-hidden="true" className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-80 max-w-full bg-muted/70" />
        </div>

        <section className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-card">
          <div className="inline-flex gap-1 rounded-lg border border-border bg-muted/50 p-1">
            <Skeleton className="h-11 w-28 rounded-md sm:h-9" />
            <Skeleton className="h-11 w-24 rounded-md bg-card/70 sm:h-9" />
            <Skeleton className="h-11 w-20 rounded-md bg-card/70 sm:h-9" />
          </div>

          <div className="space-y-2">
            <Skeleton className="h-3 w-40" />
            <div className="relative">
              <Skeleton className="h-11 w-full rounded-lg" />
              <Skeleton className="absolute top-1/2 left-3 size-4 -translate-y-1/2 rounded-sm bg-card/70" />
            </div>
          </div>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <Skeleton className="h-3 w-40 bg-muted/70" />
          <Skeleton className="h-3 w-56 max-w-full bg-muted/70" />
        </div>

        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-3">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-6 w-56 max-w-full rounded-full" />
          </header>

          <div className="hidden md:block">
            <table className="w-full">
              <thead className="border-b border-border">
                <tr>
                  <th className="px-4 py-2.5 text-left">
                    <Skeleton className="h-3 w-28 bg-muted/70" />
                  </th>
                  <th className="px-4 py-2.5">
                    <Skeleton className="ml-auto h-3 w-24 bg-muted/70" />
                  </th>
                  <th className="px-4 py-2.5">
                    <Skeleton className="ml-auto h-3 w-20 bg-muted/70" />
                  </th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, indice) => (
                  <FilaMatrizSkeleton key={indice} />
                ))}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-border md:hidden">
            {Array.from({ length: 4 }).map((_, indice) => (
              <TarjetaRangoSkeleton key={indice} />
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

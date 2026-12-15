import { Skeleton } from "@/components/ui/skeleton";

const FILAS_ESCRITORIO = 5;
const TARJETAS_MOVIL = 3;
const ANCHOS_ENCABEZADO = [
  "w-16",
  "w-40",
  "w-24",
  "w-32",
  "w-24",
  "w-28",
  "w-20",
  "w-12",
];

export function ResultadosSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-4">
      <div className="hidden overflow-hidden rounded-xl border border-border bg-card shadow-card lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px]">
            <thead className="border-b border-border bg-muted/50">
              <tr>
                {ANCHOS_ENCABEZADO.map((ancho, indice) => (
                  <th key={indice} className="px-3 py-3 xl:px-4">
                    <Skeleton className={`h-3 rounded-sm ${ancho}`} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: FILAS_ESCRITORIO }).map((_, indice) => (
                <tr key={indice} className="border-b border-border last:border-0">
                  <td className="px-3 py-4 xl:px-4">
                    <Skeleton className="h-4 w-20" />
                  </td>
                  <td className="px-3 py-4 xl:px-4">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="mt-1.5 h-3 w-52 bg-muted/70" />
                  </td>
                  <td className="px-3 py-4 xl:px-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="mt-1.5 h-3 w-20 bg-muted/70" />
                  </td>
                  <td className="px-3 py-4 xl:px-4">
                    <Skeleton className="h-6 w-28 rounded-full" />
                    <Skeleton className="mt-1.5 h-3 w-24 bg-muted/70" />
                  </td>
                  <td className="px-3 py-4 xl:px-4">
                    <Skeleton className="ml-auto h-4 w-20" />
                  </td>
                  <td className="px-3 py-4 xl:px-4">
                    <Skeleton className="ml-auto h-4 w-20" />
                  </td>
                  <td className="px-3 py-4 xl:px-4">
                    <Skeleton className="h-4 w-20" />
                  </td>
                  <td className="px-3 py-4 xl:px-4">
                    <Skeleton className="ml-auto h-4 w-10" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-border px-4 py-3">
          <Skeleton className="h-3 w-40" />
          <Skeleton className="h-9 w-44 rounded-lg" />
        </div>
      </div>

      <div className="space-y-3 lg:hidden">
        {Array.from({ length: TARJETAS_MOVIL }).map((_, indice) => (
          <div
            key={indice}
            className="rounded-xl border border-border bg-card p-4 shadow-card"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-44 bg-muted/70" />
              </div>
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-border pt-3">
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-14 bg-muted/70" />
                <Skeleton className="h-4 w-28" />
              </div>
              <div className="space-y-1.5">
                <Skeleton className="ml-auto h-3 w-20 bg-muted/70" />
                <Skeleton className="ml-auto h-4 w-20" />
              </div>
              <div className="space-y-1.5">
                <Skeleton className="h-3 w-14 bg-muted/70" />
                <Skeleton className="h-4 w-20" />
              </div>
              <div className="space-y-1.5">
                <Skeleton className="ml-auto h-3 w-24 bg-muted/70" />
                <Skeleton className="ml-auto h-4 w-20" />
              </div>
            </div>
            <div className="mt-3 flex justify-end">
              <Skeleton className="h-4 w-12" />
            </div>
          </div>
        ))}
        <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 shadow-card">
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-11 w-28 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function PaginaExpedientesSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="space-y-6">
      <span className="sr-only">Cargando expedientes…</span>

      <div aria-hidden="true" className="space-y-5">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 bg-muted/70" />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 lg:gap-3">
          {Array.from({ length: 5 }).map((_, indice) => (
            <div
              key={indice}
              className={`rounded-xl border border-border bg-card px-3.5 py-3 shadow-card sm:px-4 ${
                indice === 0 ? "col-span-2 sm:col-span-1" : ""
              }`}
            >
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-2 h-7 w-12" />
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-border bg-card p-4 shadow-card">
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-14" />
              <Skeleton className="h-11 w-full rounded-lg" />
            </div>
            <div className="space-y-2 md:w-56">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-11 w-full rounded-lg" />
            </div>
          </div>
        </div>

        <ResultadosSkeleton />
      </div>
    </div>
  );
}

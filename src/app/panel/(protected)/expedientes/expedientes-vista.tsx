"use client";

import { cn } from "cn";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  Plus,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useOptimistic,
  useRef,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  construirUrlLista,
  esEstatusContractual,
  LONGITUD_MAX_BUSQUEDA,
  paginasVisibles,
  siguienteOrden,
  textoResultados,
  type ConteosKpi,
  type ExpedienteVista,
  type OrdenLista,
  type ParametrosLista,
} from "@/lib/expedientes-listado";
import {
  ESTATUS_CONTRACTUALES,
  estatusContractualBadgeClasses,
  estatusContractualLabels,
  estatusDotClasses,
  estatusLabels,
  formatCurrency,
  formatDateOnly,
  obtenerEstatusContractual,
  tipoInmuebleLabels,
  tipoPolizaLabels,
  type EstatusContractual,
} from "@/lib/format";
import { ResultadosSkeleton } from "./expedientes-skeleton";

type ExpedientesVistaProps = {
  parametros: ParametrosLista;
  filas: ExpedienteVista[];
  conteos: ConteosKpi;
  total: number;
  totalPaginas: number;
  tamanoPagina: number;
};

const TARJETAS_KPI: Array<{
  clave: keyof ConteosKpi;
  etiqueta: string;
  estatus: EstatusContractual | null;
}> = [
  { clave: "total", etiqueta: "Total", estatus: null },
  { clave: "incompleta", etiqueta: "Incompletas", estatus: "incompleta" },
  {
    clave: "en_investigacion",
    etiqueta: "En investigación",
    estatus: "en_investigacion",
  },
  { clave: "aprobada", etiqueta: "Aprobadas", estatus: "aprobada" },
  { clave: "rechazada", etiqueta: "Rechazadas", estatus: "rechazada" },
];

const CLASE_BOTON_PAGINACION =
  "inline-flex h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-border bg-background px-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 md:h-9 md:min-w-9";

function IndicadorOrden({
  activo,
  dir,
}: {
  activo: boolean;
  dir: "asc" | "desc";
}) {
  if (!activo) {
    return (
      <ArrowUpDown
        aria-hidden="true"
        className="size-3.5 text-muted-foreground/70"
      />
    );
  }

  return dir === "asc" ? (
    <ArrowUp aria-hidden="true" className="size-3.5 text-primary" />
  ) : (
    <ArrowDown aria-hidden="true" className="size-3.5 text-primary" />
  );
}

function FilaExpediente({ fila }: { fila: ExpedienteVista }) {
  const contractual = obtenerEstatusContractual(fila.estatus);
  const tipoInmueble =
    tipoInmuebleLabels[fila.tipo_inmueble] ?? fila.tipo_inmueble;
  const tipoPoliza = tipoPolizaLabels[fila.tipo_poliza] ?? fila.tipo_poliza;

  return (
    <tr className="relative cursor-pointer border-b border-border transition-colors last:border-0 hover:bg-muted/40 focus-within:bg-muted/40">
      <td className="px-3 py-3 font-medium whitespace-nowrap text-foreground xl:px-4">
        {fila.folio}
      </td>
      <td className="max-w-[280px] px-3 py-3 xl:px-4">
        <p
          className="truncate font-medium text-foreground"
          title={fila.clienteNombre}
        >
          {fila.clienteNombre}
        </p>
        <p
          className="truncate text-xs text-muted-foreground"
          title={fila.clienteSecundario}
        >
          {fila.clienteSecundario}
        </p>
      </td>
      <td className="px-3 py-3 xl:px-4">
        <p className="text-foreground">{tipoInmueble}</p>
        <p className="text-xs text-muted-foreground">Póliza {tipoPoliza}</p>
      </td>
      <td className="px-3 py-3 xl:px-4">
        <div className="flex flex-col items-start gap-1">
          <span
            data-testid="estatus-contractual"
            className={cn(
              "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
              estatusContractualBadgeClasses[contractual],
            )}
          >
            {estatusContractualLabels[contractual]}
          </span>
          <p
            data-testid="estatus-interno"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                estatusDotClasses[fila.estatus] ?? "bg-muted-foreground",
              )}
            />
            {estatusLabels[fila.estatus] ?? fila.estatus}
          </p>
        </div>
      </td>
      <td className="px-3 py-3 text-right whitespace-nowrap tabular-nums text-foreground xl:px-4">
        {formatCurrency(fila.monto_renta)}
      </td>
      <td className="px-3 py-3 text-right whitespace-nowrap tabular-nums text-foreground xl:px-4">
        {formatCurrency(fila.monto_poliza)}
      </td>
      <td className="px-3 py-3 whitespace-nowrap tabular-nums text-foreground xl:px-4">
        {formatDateOnly(fila.created_at)}
      </td>
      <td className="px-3 py-3 text-right whitespace-nowrap xl:px-4">
        <Link
          href={`/panel/expedientes/${fila.id}`}
          aria-label={`Ver expediente ${fila.folio}`}
          className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary transition-colors after:absolute after:inset-0 after:content-[''] hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Ver
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </td>
    </tr>
  );
}

function TarjetaExpediente({ fila }: { fila: ExpedienteVista }) {
  const contractual = obtenerEstatusContractual(fila.estatus);
  const tipoInmueble =
    tipoInmuebleLabels[fila.tipo_inmueble] ?? fila.tipo_inmueble;
  const tipoPoliza = tipoPolizaLabels[fila.tipo_poliza] ?? fila.tipo_poliza;

  return (
    <li className="relative cursor-pointer rounded-xl border border-border bg-card p-4 shadow-card transition-colors hover:bg-muted/40 focus-within:bg-muted/40">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
            {fila.folio}
          </p>
          <p
            className="mt-0.5 truncate font-medium text-foreground"
            title={fila.clienteNombre}
          >
            {fila.clienteNombre}
          </p>
          <p
            className="truncate text-xs text-muted-foreground"
            title={fila.clienteSecundario}
          >
            {fila.clienteSecundario}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <span
            data-testid="estatus-contractual"
            className={cn(
              "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
              estatusContractualBadgeClasses[contractual],
            )}
          >
            {estatusContractualLabels[contractual]}
          </span>
          <p
            data-testid="estatus-interno"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                estatusDotClasses[fila.estatus] ?? "bg-muted-foreground",
              )}
            />
            {estatusLabels[fila.estatus] ?? fila.estatus}
          </p>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border pt-3 text-sm">
        <div>
          <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">
            Tipo
          </dt>
          <dd className="text-foreground">
            {tipoInmueble} · Póliza {tipoPoliza}
          </dd>
        </div>
        <div className="text-right">
          <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">
            Renta mensual
          </dt>
          <dd className="tabular-nums text-foreground">
            {formatCurrency(fila.monto_renta)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">
            Creado
          </dt>
          <dd className="tabular-nums text-foreground">
            {formatDateOnly(fila.created_at)}
          </dd>
        </div>
        <div className="text-right">
          <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">
            Póliza (sin IVA)
          </dt>
          <dd className="tabular-nums text-foreground">
            {formatCurrency(fila.monto_poliza)}
          </dd>
        </div>
      </dl>

      <div className="mt-3 flex justify-end">
        <Link
          href={`/panel/expedientes/${fila.id}`}
          aria-label={`Ver expediente ${fila.folio}`}
          className="inline-flex min-h-11 items-center gap-1 rounded-sm px-1 text-sm font-medium text-primary transition-colors after:absolute after:inset-0 after:content-[''] hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          Ver
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </li>
  );
}

function PieResultados({
  pagina,
  totalPaginas,
  total,
  tamanoPagina,
  onPagina,
  className,
}: {
  pagina: number;
  totalPaginas: number;
  total: number;
  tamanoPagina: number;
  onPagina: (pagina: number) => void;
  className?: string;
}) {
  const texto = textoResultados({ pagina, tamano: tamanoPagina, total });

  return (
    <div
      className={cn(
        "flex flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-4",
        className,
      )}
    >
      <p className="text-xs tabular-nums text-muted-foreground">{texto}</p>

      {totalPaginas > 1 ? (
        <nav
          aria-label="Paginación de expedientes"
          className="flex flex-wrap items-center gap-1"
        >
          <button
            type="button"
            onClick={() => onPagina(pagina - 1)}
            disabled={pagina <= 1}
            aria-label="Página anterior"
            className={CLASE_BOTON_PAGINACION}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">Anterior</span>
          </button>

          {paginasVisibles(pagina, totalPaginas).map((elemento, indice) =>
            elemento === "elipsis" ? (
              <span
                key={`elipsis-${indice}`}
                aria-hidden="true"
                className="px-1 text-xs text-muted-foreground"
              >
                …
              </span>
            ) : (
              <button
                key={elemento}
                type="button"
                onClick={() => onPagina(elemento)}
                aria-label={`Página ${elemento}`}
                aria-current={elemento === pagina ? "page" : undefined}
                className={cn(
                  CLASE_BOTON_PAGINACION,
                  "px-0",
                  elemento === pagina &&
                    "border-primary/35 bg-secondary font-semibold text-primary hover:bg-secondary",
                )}
              >
                {elemento}
              </button>
            ),
          )}

          <button
            type="button"
            onClick={() => onPagina(pagina + 1)}
            disabled={pagina >= totalPaginas}
            aria-label="Página siguiente"
            className={CLASE_BOTON_PAGINACION}
          >
            <span className="hidden sm:inline">Siguiente</span>
            <ChevronRight aria-hidden="true" className="size-4" />
          </button>
        </nav>
      ) : null}
    </div>
  );
}

export function ExpedientesVista({
  parametros,
  filas,
  conteos,
  total,
  totalPaginas,
  tamanoPagina,
}: ExpedientesVistaProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [paramsOptimistas, setParamsOptimistas] = useOptimistic(
    parametros,
    (_actual, nuevos: ParametrosLista) => nuevos,
  );
  const paramsRef = useRef(parametros);
  const inputBusquedaRef = useRef<HTMLInputElement>(null);
  const temporizadorRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ultimaQEnviadaRef = useRef(parametros.q);

  useEffect(() => {
    paramsRef.current = parametros;
  }, [parametros]);

  useEffect(() => {
    if (parametros.q !== ultimaQEnviadaRef.current) {
      ultimaQEnviadaRef.current = parametros.q;
      if (
        inputBusquedaRef.current &&
        inputBusquedaRef.current.value !== parametros.q
      ) {
        inputBusquedaRef.current.value = parametros.q;
      }
    }
  }, [parametros.q]);

  useEffect(() => {
    return () => {
      if (temporizadorRef.current) {
        clearTimeout(temporizadorRef.current);
      }
    };
  }, []);

  function navegar(cambios: Partial<ParametrosLista>) {
    const base = paramsRef.current;
    const q = (cambios.q ?? base.q)
      .trim()
      .slice(0, LONGITUD_MAX_BUSQUEDA);
    const estatus =
      cambios.estatus === undefined ? base.estatus : cambios.estatus;
    const orden = cambios.orden ?? base.orden;
    const dir = cambios.dir ?? base.dir;
    const pagina = Math.max(1, cambios.pagina ?? base.pagina);

    const nuevos: ParametrosLista = { q, estatus, orden, dir, pagina };
    const igual =
      base.q === nuevos.q &&
      base.estatus === nuevos.estatus &&
      base.orden === nuevos.orden &&
      base.dir === nuevos.dir &&
      base.pagina === nuevos.pagina;

    if (igual) {
      return;
    }

    paramsRef.current = nuevos;
    const url = construirUrlLista(nuevos);

    startTransition(() => {
      setParamsOptimistas(nuevos);
      router.replace(url, { scroll: false });
    });
  }

  function cancelarDebounce() {
    if (temporizadorRef.current) {
      clearTimeout(temporizadorRef.current);
      temporizadorRef.current = null;
    }
  }

  function manejarCambioBusqueda(event: ChangeEvent<HTMLInputElement>) {
    const valor = event.target.value;
    cancelarDebounce();
    temporizadorRef.current = setTimeout(() => {
      temporizadorRef.current = null;
      const limpio = valor.trim().slice(0, LONGITUD_MAX_BUSQUEDA);
      if (limpio === paramsRef.current.q) {
        return;
      }
      ultimaQEnviadaRef.current = limpio;
      navegar({ q: limpio, pagina: 1 });
    }, 300);
  }

  function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    cancelarDebounce();
    const limpio = (inputBusquedaRef.current?.value ?? "")
      .trim()
      .slice(0, LONGITUD_MAX_BUSQUEDA);
    ultimaQEnviadaRef.current = limpio;
    navegar({ q: limpio, pagina: 1 });
  }

  function limpiarBusqueda() {
    cancelarDebounce();
    if (inputBusquedaRef.current) {
      inputBusquedaRef.current.value = "";
      inputBusquedaRef.current.focus();
    }
    ultimaQEnviadaRef.current = "";
    navegar({ q: "", pagina: 1 });
  }

  function limpiarFiltros() {
    cancelarDebounce();
    if (inputBusquedaRef.current) {
      inputBusquedaRef.current.value = "";
    }
    ultimaQEnviadaRef.current = "";
    navegar({
      q: "",
      estatus: null,
      orden: "creado",
      dir: "desc",
      pagina: 1,
    });
  }

  function aplicarEstatus(estatus: EstatusContractual | null) {
    navegar({ estatus, pagina: 1 });
  }

  function manejarCambioEstatus(event: ChangeEvent<HTMLSelectElement>) {
    const valor = event.target.value;
    aplicarEstatus(esEstatusContractual(valor) ? valor : null);
  }

  function alternarOrden(columna: OrdenLista) {
    const actual = paramsRef.current;
    const siguiente = siguienteOrden(actual.orden, actual.dir, columna);
    navegar({ ...siguiente, pagina: 1 });
  }

  function irAPagina(pagina: number) {
    const destino = Math.min(Math.max(1, pagina), totalPaginas);
    navegar({ pagina: destino });
  }

  const hayFiltros = Boolean(paramsOptimistas.q || paramsOptimistas.estatus);
  const vacioReal = !hayFiltros && conteos.total === 0;
  const textoResumen = textoResultados({
    pagina: paramsOptimistas.pagina,
    tamano: tamanoPagina,
    total,
  });

  return (
    <div className="space-y-5">
      <section
        aria-label="Resumen de expedientes"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 lg:gap-3"
      >
        {TARJETAS_KPI.map((tarjeta) => {
          const activa = paramsOptimistas.estatus === tarjeta.estatus;

          return (
            <button
              key={tarjeta.clave}
              type="button"
              onClick={() => aplicarEstatus(tarjeta.estatus)}
              aria-pressed={activa}
              className={cn(
                "flex min-h-11 flex-col items-start gap-0.5 rounded-xl border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:px-4",
                tarjeta.estatus === null && "col-span-2 sm:col-span-1",
                activa
                  ? "border-primary/35 bg-secondary shadow-card"
                  : "border-border bg-card hover:bg-muted/50",
              )}
            >
              <span
                className={cn(
                  "text-[11px] font-medium uppercase tracking-wide",
                  activa ? "text-primary" : "text-muted-foreground",
                )}
              >
                {tarjeta.etiqueta}
              </span>
              <span className="font-heading text-2xl leading-tight font-semibold tabular-nums text-foreground">
                {conteos[tarjeta.clave]}
              </span>
            </button>
          );
        })}
      </section>

      <section
        aria-label="Buscar y filtrar expedientes"
        className="rounded-xl border border-border bg-card p-4 shadow-card"
      >
        <form
          role="search"
          aria-label="Buscar y filtrar expedientes"
          onSubmit={manejarEnvio}
          className="flex flex-col gap-3 md:flex-row md:items-end"
        >
          <div className="min-w-0 flex-1 space-y-2">
            <Label htmlFor="buscar-expedientes">Buscar</Label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                ref={inputBusquedaRef}
                id="buscar-expedientes"
                name="q"
                type="text"
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="search"
                defaultValue={parametros.q}
                onChange={manejarCambioBusqueda}
                placeholder="Folio, cliente, propietario o dirección"
                maxLength={LONGITUD_MAX_BUSQUEDA}
                className="peer h-11 pr-11 pl-9"
              />
              <button
                type="button"
                onClick={limpiarBusqueda}
                aria-label="Limpiar búsqueda"
                className="absolute inset-y-0 right-0 flex size-11 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring peer-placeholder-shown:pointer-events-none peer-placeholder-shown:invisible"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>

          <div className="space-y-2 md:w-56">
            <Label htmlFor="estatus">Estatus contractual</Label>
            <Select
              id="estatus"
              name="estatus"
              value={paramsOptimistas.estatus ?? ""}
              onChange={manejarCambioEstatus}
              className="h-11"
            >
              <option value="">Todos</option>
              {ESTATUS_CONTRACTUALES.map((opcion) => (
                <option key={opcion.value} value={opcion.value}>
                  {opcion.label}
                </option>
              ))}
            </Select>
          </div>

          {hayFiltros ? (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="inline-flex h-11 items-center justify-center gap-1.5 self-start rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring md:self-auto"
            >
              <X aria-hidden="true" className="size-4" />
              Limpiar filtros
            </button>
          ) : null}
        </form>
      </section>

      <div aria-busy={isPending} className="space-y-4">
        <p role="status" aria-live="polite" className="sr-only">
          {isPending ? "Cargando expedientes…" : textoResumen}
        </p>

        {isPending ? (
          <ResultadosSkeleton />
        ) : filas.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center shadow-card sm:p-10">
            <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
              <FileText aria-hidden="true" className="size-5" />
            </div>

            {vacioReal ? (
              <>
                <h2 className="mt-4 font-heading text-xl font-semibold">
                  Aún no hay expedientes
                </h2>
                <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                  Crea el primer expediente para comenzar a dar seguimiento a
                  pólizas.
                </p>
                <div className="mt-5 flex justify-center">
                  <Link
                    href="/panel/expedientes/nuevo"
                    className={buttonVariants({ variant: "secondary" })}
                  >
                    <Plus aria-hidden="true" className="size-4" />
                    Nuevo expediente
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h2 className="mt-4 font-heading text-xl font-semibold">
                  Sin coincidencias
                </h2>
                <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                  No hay expedientes que coincidan con tu búsqueda o filtros.
                </p>
                <div className="mt-5 flex justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={limpiarFiltros}
                  >
                    <X aria-hidden="true" className="size-4" />
                    Limpiar filtros
                  </Button>
                </div>
              </>
            )}

            <p className="mt-4 text-xs tabular-nums text-muted-foreground">
              {textoResumen}
            </p>
          </div>
        ) : (
          <>
            <div className="hidden lg:block">
              <div className="overflow-hidden rounded-xl border border-border bg-card shadow-card">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[960px] text-left text-sm">
                    <caption className="sr-only">
                      Listado de expedientes
                    </caption>
                    <thead className="border-b border-border bg-muted/50 text-[11px] uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th
                          scope="col"
                          aria-sort={
                            paramsOptimistas.orden === "folio"
                              ? paramsOptimistas.dir === "asc"
                                ? "ascending"
                                : "descending"
                              : "none"
                          }
                          className="px-3 py-3 font-medium xl:px-4"
                        >
                          <button
                            type="button"
                            onClick={() => alternarOrden("folio")}
                            aria-label="Ordenar por folio"
                            className="inline-flex items-center gap-1 rounded-md text-xs font-medium uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Folio
                            <IndicadorOrden
                              activo={paramsOptimistas.orden === "folio"}
                              dir={paramsOptimistas.dir}
                            />
                          </button>
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 font-medium xl:px-4"
                        >
                          Cliente / Inmueble
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 font-medium xl:px-4"
                        >
                          Tipo
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 font-medium xl:px-4"
                        >
                          Estatus contractual
                        </th>
                        <th
                          scope="col"
                          aria-sort={
                            paramsOptimistas.orden === "renta"
                              ? paramsOptimistas.dir === "asc"
                                ? "ascending"
                                : "descending"
                              : "none"
                          }
                          className="px-3 py-3 text-right font-medium xl:px-4"
                        >
                          <button
                            type="button"
                            onClick={() => alternarOrden("renta")}
                            aria-label="Ordenar por renta mensual"
                            className="inline-flex items-center justify-end gap-1 rounded-md text-xs font-medium uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Renta mensual
                            <IndicadorOrden
                              activo={paramsOptimistas.orden === "renta"}
                              dir={paramsOptimistas.dir}
                            />
                          </button>
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-right font-medium xl:px-4"
                        >
                          Monto póliza
                          <span className="block text-[10px] font-normal normal-case tracking-normal">
                            (sin IVA)
                          </span>
                        </th>
                        <th
                          scope="col"
                          aria-sort={
                            paramsOptimistas.orden === "creado"
                              ? paramsOptimistas.dir === "asc"
                                ? "ascending"
                                : "descending"
                              : "none"
                          }
                          className="px-3 py-3 font-medium xl:px-4"
                        >
                          <button
                            type="button"
                            onClick={() => alternarOrden("creado")}
                            aria-label="Ordenar por fecha de creación"
                            className="inline-flex items-center gap-1 rounded-md text-xs font-medium uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            Creado
                            <IndicadorOrden
                              activo={paramsOptimistas.orden === "creado"}
                              dir={paramsOptimistas.dir}
                            />
                          </button>
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-right font-medium xl:px-4"
                        >
                          Acción
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filas.map((fila) => (
                        <FilaExpediente key={fila.id} fila={fila} />
                      ))}
                    </tbody>
                  </table>
                </div>

                <PieResultados
                  className="border-t border-border"
                  pagina={paramsOptimistas.pagina}
                  totalPaginas={totalPaginas}
                  total={total}
                  tamanoPagina={tamanoPagina}
                  onPagina={irAPagina}
                />
              </div>
            </div>

            <div className="space-y-3 lg:hidden">
              <ul className="space-y-3">
                {filas.map((fila) => (
                  <TarjetaExpediente key={fila.id} fila={fila} />
                ))}
              </ul>
              <div className="rounded-xl border border-border bg-card shadow-card">
                <PieResultados
                  pagina={paramsOptimistas.pagina}
                  totalPaginas={totalPaginas}
                  total={total}
                  tamanoPagina={tamanoPagina}
                  onPagina={irAPagina}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

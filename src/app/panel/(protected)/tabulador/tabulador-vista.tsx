"use client";

import { cn } from "cn";
import { Check, Pencil, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useOptimistic,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/format";
import {
  calcularTotalConIva16,
  construirComparativaInmueble,
  construirUrlTabulador,
  esVigenciaGeneral,
  formatearRangoTarifa,
  formatearTituloEdicionTarifa,
  formatearVigenciaTarifa,
  interpretarConsultaTabulador,
  LONGITUD_MAX_BUSQUEDA_TABULADOR,
  montoEnRangoRenta,
  normalizarParametrosTabulador,
  obtenerSimulacionRenta,
  parametrosTabuladorIguales,
  tarifaCoincideConRenta,
  type ComparativaInmueble,
  type FiltroInmueble,
  type ParametrosTabulador,
  type SimulacionInmueble,
  type TarifaTabulador,
  type VigenciaGeneral,
} from "@/lib/tabulador";
import { DialogoEdicionTarifa } from "./dialogo-edicion-tarifa";

type TabuladorVistaProps = {
  parametros: ParametrosTabulador;
  tarifas: TarifaTabulador[];
  totalTarifas: number;
  totalFiltradas: number;
  esAdmin: boolean;
};

const OPCIONES_INMUEBLE: Array<{ value: FiltroInmueble; label: string }> = [
  { value: "habitacional", label: "Habitacional" },
  { value: "comercial", label: "Comercial" },
  { value: "todos", label: "Todos" },
];

function formatearMontosSimulacion(item: SimulacionInmueble): string {
  const basica = item.basica
    ? `Básica: ${formatCurrency(item.basica.monto_poliza)}`
    : "Básica: sin tarifa";
  const plus = item.plus
    ? `Plus: ${formatCurrency(item.plus.monto_poliza)}`
    : "Plus: sin tarifa";
  return `${basica} · ${plus}`;
}

function formatearMontosConIva(item: SimulacionInmueble): string {
  const partes: string[] = [];
  if (item.basica) {
    partes.push(
      `Básica: ${formatCurrency(calcularTotalConIva16(item.basica.monto_poliza))}`,
    );
  }
  if (item.plus) {
    partes.push(
      `Plus: ${formatCurrency(calcularTotalConIva16(item.plus.monto_poliza))}`,
    );
  }
  return partes.join(" · ");
}

function BotonEditarTarifa({
  tarifa,
  onEditar,
}: {
  tarifa: TarifaTabulador;
  onEditar: (tarifa: TarifaTabulador) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onEditar(tarifa)}
      aria-label={formatearTituloEdicionTarifa(tarifa)}
      className="inline-flex h-11 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring md:h-8 md:opacity-60 md:group-hover/row:opacity-100 md:group-hover/card:opacity-100 md:focus-visible:opacity-100"
    >
      <Pencil aria-hidden="true" className="size-3.5" />
      Editar
    </button>
  );
}

function CeldaMontoComparativa({
  tarifa,
  esAdmin,
  vigenciaGeneral,
  onEditar,
}: {
  tarifa: TarifaTabulador | null;
  esAdmin: boolean;
  vigenciaGeneral: VigenciaGeneral | null;
  onEditar: (tarifa: TarifaTabulador) => void;
}) {
  if (!tarifa) {
    return (
      <td className="px-4 py-3 text-right align-middle text-muted-foreground">
        —
      </td>
    );
  }

  const esExcepcion = !esVigenciaGeneral(tarifa, vigenciaGeneral);

  return (
    <td className="px-4 py-3 text-right align-middle">
      <div className="flex flex-col items-end gap-1">
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <span className="font-medium whitespace-nowrap tabular-nums text-foreground">
            {formatCurrency(tarifa.monto_poliza)}
          </span>
          {esAdmin ? (
            <BotonEditarTarifa tarifa={tarifa} onEditar={onEditar} />
          ) : null}
        </div>
        {esExcepcion ? (
          <p className="text-[11px] whitespace-nowrap tabular-nums text-muted-foreground">
            Vig.{" "}
            {formatearVigenciaTarifa(
              tarifa.vigente_desde,
              tarifa.vigente_hasta,
            )}
          </p>
        ) : null}
      </div>
    </td>
  );
}

function MontoMovil({
  etiqueta,
  tarifa,
  esAdmin,
  vigenciaGeneral,
  onEditar,
}: {
  etiqueta: string;
  tarifa: TarifaTabulador;
  esAdmin: boolean;
  vigenciaGeneral: VigenciaGeneral | null;
  onEditar: (tarifa: TarifaTabulador) => void;
}) {
  const esExcepcion = !esVigenciaGeneral(tarifa, vigenciaGeneral);

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
          {etiqueta}
        </p>
        <p className="mt-0.5 font-heading text-xl font-semibold tabular-nums text-primary">
          {formatCurrency(tarifa.monto_poliza)}
        </p>
        {esExcepcion ? (
          <p className="mt-0.5 text-[11px] tabular-nums text-muted-foreground">
            Vig.{" "}
            {formatearVigenciaTarifa(
              tarifa.vigente_desde,
              tarifa.vigente_hasta,
            )}
          </p>
        ) : null}
      </div>
      {esAdmin ? (
        <BotonEditarTarifa tarifa={tarifa} onEditar={onEditar} />
      ) : null}
    </div>
  );
}

function ListaPolizaFallback({
  titulo,
  tarifas,
  esAdmin,
  vigenciaGeneral,
  montoResaltado,
  onEditar,
}: {
  titulo: string;
  tarifas: TarifaTabulador[];
  esAdmin: boolean;
  vigenciaGeneral: VigenciaGeneral | null;
  montoResaltado: number | null;
  onEditar: (tarifa: TarifaTabulador) => void;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-background/60">
      <header className="border-b border-border bg-muted/30 px-3 py-2.5">
        <h3 className="text-sm font-semibold text-foreground">{titulo}</h3>
      </header>

      {tarifas.length === 0 ? (
        <p className="px-3 py-4 text-sm text-muted-foreground">
          Sin tarifas registradas para esta póliza.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {tarifas.map((tarifa) => {
            const resaltada =
              montoResaltado !== null &&
              tarifaCoincideConRenta(tarifa, montoResaltado);
            const esExcepcion = !esVigenciaGeneral(tarifa, vigenciaGeneral);

            return (
              <li
                key={tarifa.id}
                data-highlighted={resaltada ? "true" : undefined}
                className={cn(
                  "group/card flex flex-wrap items-center justify-between gap-2 px-3 py-3 transition-colors",
                  resaltada
                    ? "border-l-4 border-l-primary bg-accent/70"
                    : "hover:bg-muted/30",
                )}
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium tabular-nums text-foreground">
                    {formatearRangoTarifa(
                      tarifa.rango_renta_min,
                      tarifa.rango_renta_max,
                    )}
                  </p>
                  {resaltada ? (
                    <span className="mt-1 inline-flex rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold tracking-wide text-primary uppercase">
                      Renta consultada
                    </span>
                  ) : null}
                  {esExcepcion ? (
                    <p className="mt-1 text-[11px] tabular-nums text-muted-foreground">
                      Vig.{" "}
                      {formatearVigenciaTarifa(
                        tarifa.vigente_desde,
                        tarifa.vigente_hasta,
                      )}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <p className="font-heading text-lg font-semibold tabular-nums text-primary">
                    {formatCurrency(tarifa.monto_poliza)}
                  </p>
                  {esAdmin ? (
                    <BotonEditarTarifa tarifa={tarifa} onEditar={onEditar} />
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function SeccionComparativa({
  comparativa,
  esAdmin,
  montoResaltado,
  onEditar,
}: {
  comparativa: ComparativaInmueble;
  esAdmin: boolean;
  montoResaltado: number | null;
  onEditar: (tarifa: TarifaTabulador) => void;
}) {
  const idTitulo = `tabulador-${comparativa.tipoInmueble}`;
  const { vigenciaGeneral } = comparativa;

  return (
    <section
      aria-labelledby={idTitulo}
      className="overflow-hidden rounded-xl border border-border bg-card shadow-card"
    >
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-3">
        <h2
          id={idTitulo}
          className="font-heading text-lg font-semibold tracking-tight text-foreground"
        >
          {comparativa.titulo}
        </h2>
        {vigenciaGeneral ? (
          <p className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground">
            <span>Vigencia general:</span>
            <span className="font-medium text-foreground tabular-nums">
              {vigenciaGeneral.etiqueta}
            </span>
          </p>
        ) : null}
      </header>

      {comparativa.modo === "comparativa" ? (
        <>
          <div className="hidden md:block">
            <table className="w-full text-sm">
              <caption className="sr-only">
                Comparativa de tarifas por rango de renta ·{" "}
                {comparativa.titulo}
              </caption>
              <thead>
                <tr className="border-b border-border text-left text-xs tracking-wide text-muted-foreground uppercase">
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Rango de renta
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-right font-medium"
                  >
                    Póliza Básica
                  </th>
                  <th
                    scope="col"
                    className="px-4 py-2.5 text-right font-medium"
                  >
                    Póliza Plus
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparativa.filas.map((fila) => {
                  const resaltada =
                    montoResaltado !== null &&
                    montoEnRangoRenta(
                      montoResaltado,
                      fila.rango_renta_min,
                      fila.rango_renta_max,
                    );

                  return (
                    <tr
                      key={fila.clave}
                      data-highlighted={resaltada ? "true" : undefined}
                      className={cn(
                        "group/row border-b border-border transition-colors last:border-0",
                        resaltada ? "bg-accent/70" : "hover:bg-muted/30",
                      )}
                    >
                      <th
                        scope="row"
                        className={cn(
                          "px-4 py-3 text-left align-middle font-medium whitespace-nowrap tabular-nums text-foreground",
                          resaltada && "border-l-4 border-l-primary",
                        )}
                      >
                        <span className="block">
                          {formatearRangoTarifa(
                            fila.rango_renta_min,
                            fila.rango_renta_max,
                          )}
                        </span>
                        {resaltada ? (
                          <span className="mt-1 inline-flex rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold tracking-wide text-primary uppercase">
                            Renta consultada
                          </span>
                        ) : null}
                      </th>
                      <CeldaMontoComparativa
                        tarifa={fila.basica}
                        esAdmin={esAdmin}
                        vigenciaGeneral={vigenciaGeneral}
                        onEditar={onEditar}
                      />
                      <CeldaMontoComparativa
                        tarifa={fila.plus}
                        esAdmin={esAdmin}
                        vigenciaGeneral={vigenciaGeneral}
                        onEditar={onEditar}
                      />
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-border md:hidden">
            {comparativa.filas.map((fila) => {
              const resaltada =
                montoResaltado !== null &&
                montoEnRangoRenta(
                  montoResaltado,
                  fila.rango_renta_min,
                  fila.rango_renta_max,
                );

              return (
                <li
                  key={fila.clave}
                  data-highlighted={resaltada ? "true" : undefined}
                  className={cn(
                    "space-y-3 p-4",
                    resaltada && "border-l-4 border-l-primary bg-accent/70",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium tabular-nums text-foreground">
                      {formatearRangoTarifa(
                        fila.rango_renta_min,
                        fila.rango_renta_max,
                      )}
                    </p>
                    {resaltada ? (
                      <span className="inline-flex rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold tracking-wide text-primary uppercase">
                        Renta consultada
                      </span>
                    ) : null}
                  </div>

                  <div className="space-y-3">
                    {fila.basica ? (
                      <MontoMovil
                        etiqueta="Póliza Básica"
                        tarifa={fila.basica}
                        esAdmin={esAdmin}
                        vigenciaGeneral={vigenciaGeneral}
                        onEditar={onEditar}
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Póliza Básica: sin tarifa
                      </p>
                    )}
                    {fila.plus ? (
                      <MontoMovil
                        etiqueta="Póliza Plus"
                        tarifa={fila.plus}
                        esAdmin={esAdmin}
                        vigenciaGeneral={vigenciaGeneral}
                        onEditar={onEditar}
                      />
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Póliza Plus: sin tarifa
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-4 p-4 lg:grid-cols-2">
          <ListaPolizaFallback
            titulo="Póliza Básica"
            tarifas={comparativa.basica}
            esAdmin={esAdmin}
            vigenciaGeneral={vigenciaGeneral}
            montoResaltado={montoResaltado}
            onEditar={onEditar}
          />
          <ListaPolizaFallback
            titulo="Póliza Plus"
            tarifas={comparativa.plus}
            esAdmin={esAdmin}
            vigenciaGeneral={vigenciaGeneral}
            montoResaltado={montoResaltado}
            onEditar={onEditar}
          />
        </div>
      )}
    </section>
  );
}

export function TabuladorVista({
  parametros,
  tarifas,
  totalTarifas,
  totalFiltradas,
  esAdmin,
}: TabuladorVistaProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [paramsOptimistas, setParamsOptimistas] = useOptimistic(
    parametros,
    (_actual, nuevos: ParametrosTabulador) => nuevos,
  );
  const [consulta, setConsulta] = useState(parametros.q);
  const [tarifaEditando, setTarifaEditando] = useState<TarifaTabulador | null>(
    null,
  );
  const [mensaje, setMensaje] = useState<string | null>(null);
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
      setConsulta(parametros.q);
    }
  }, [parametros.q]);

  useEffect(() => {
    return () => {
      if (temporizadorRef.current) {
        clearTimeout(temporizadorRef.current);
      }
    };
  }, []);

  function cancelarDebounce() {
    if (temporizadorRef.current) {
      clearTimeout(temporizadorRef.current);
      temporizadorRef.current = null;
    }
  }

  function navegar(cambios: Partial<ParametrosTabulador>) {
    const base = paramsRef.current;
    const nuevos = normalizarParametrosTabulador({
      q: cambios.q === undefined ? base.q : cambios.q,
      inmueble:
        cambios.inmueble === undefined ? base.inmueble : cambios.inmueble,
    });

    if (parametrosTabuladorIguales(base, nuevos)) {
      return;
    }

    paramsRef.current = nuevos;
    setMensaje(null);
    const url = construirUrlTabulador(nuevos);

    startTransition(() => {
      setParamsOptimistas(nuevos);
      router.replace(url, { scroll: false });
    });
  }

  function manejarCambioBusqueda(event: ChangeEvent<HTMLInputElement>) {
    const valor = event.target.value;
    setConsulta(valor);
    cancelarDebounce();
    temporizadorRef.current = setTimeout(() => {
      temporizadorRef.current = null;
      const limpio = valor.trim().slice(0, LONGITUD_MAX_BUSQUEDA_TABULADOR);
      if (limpio === paramsRef.current.q) {
        return;
      }
      ultimaQEnviadaRef.current = limpio;
      navegar({ q: limpio });
    }, 300);
  }

  function manejarEnvio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    cancelarDebounce();
    const limpio = (inputBusquedaRef.current?.value ?? consulta)
      .trim()
      .slice(0, LONGITUD_MAX_BUSQUEDA_TABULADOR);
    ultimaQEnviadaRef.current = limpio;
    navegar({ q: limpio });
  }

  function limpiarBusqueda() {
    cancelarDebounce();
    setConsulta("");
    if (inputBusquedaRef.current) {
      inputBusquedaRef.current.value = "";
      inputBusquedaRef.current.focus();
    }
    ultimaQEnviadaRef.current = "";
    navegar({ q: "" });
  }

  function limpiarFiltros() {
    cancelarDebounce();
    setConsulta("");
    if (inputBusquedaRef.current) {
      inputBusquedaRef.current.value = "";
    }
    ultimaQEnviadaRef.current = "";
    navegar({ q: "", inmueble: "habitacional" });
  }

  function manejarCambioInmueble(inmueble: FiltroInmueble) {
    navegar({ inmueble });
  }

  function manejarEditar(tarifa: TarifaTabulador) {
    setMensaje(null);
    setTarifaEditando(tarifa);
  }

  function manejarGuardada() {
    setTarifaEditando(null);
    setMensaje("Tarifa actualizada.");
    router.refresh();
  }

  const consultaActual = interpretarConsultaTabulador(consulta);
  const montoSimulado =
    consultaActual.tipo === "monto" ? consultaActual.valor : null;
  const simulacion = useMemo(
    () =>
      montoSimulado === null
        ? []
        : obtenerSimulacionRenta(tarifas, montoSimulado),
    [tarifas, montoSimulado],
  );
  const comparativas = useMemo(
    () => construirComparativaInmueble(tarifas),
    [tarifas],
  );

  const hayFiltros =
    Boolean(paramsOptimistas.q) || paramsOptimistas.inmueble !== "habitacional";
  const vacioReal = totalTarifas === 0;
  const sinResultados = !vacioReal && comparativas.length === 0;

  return (
    <div className="space-y-5">
      <section
        aria-label="Simulador y filtros del tabulador"
        className="space-y-4 rounded-xl border border-border bg-card p-4 shadow-card"
      >
        <div className="space-y-1.5">
          <p
            id="tipo-inmueble-label"
            className="text-xs font-medium tracking-wide text-muted-foreground uppercase"
          >
            Tipo de inmueble
          </p>
          <div
            role="group"
            aria-labelledby="tipo-inmueble-label"
            className="inline-flex w-fit max-w-full flex-wrap gap-1 rounded-lg border border-border bg-muted/50 p-1"
          >
            {OPCIONES_INMUEBLE.map((opcion) => {
              const activo = paramsOptimistas.inmueble === opcion.value;
              return (
                <button
                  key={opcion.value}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => manejarCambioInmueble(opcion.value)}
                  className={cn(
                    "inline-flex h-11 items-center rounded-md px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:h-9",
                    activo
                      ? "bg-card text-primary shadow-card"
                      : "text-muted-foreground hover:bg-card/60 hover:text-foreground",
                  )}
                >
                  {opcion.label}
                </button>
              );
            })}
          </div>
        </div>

        <form
          role="search"
          aria-label="Simulador o búsqueda de rango"
          onSubmit={manejarEnvio}
          className="space-y-2"
        >
          <Label htmlFor="buscar-tabulador">Simulador o búsqueda</Label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              ref={inputBusquedaRef}
              id="buscar-tabulador"
              name="q"
              type="text"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="search"
              value={consulta}
              onChange={manejarCambioBusqueda}
              placeholder="Renta (ej. $18,500), vigencia (2027) o texto"
              maxLength={LONGITUD_MAX_BUSQUEDA_TABULADOR}
              className="h-11 pr-12 pl-9 sm:pr-24"
            />
            {consulta ? (
              <button
                type="button"
                onClick={limpiarBusqueda}
                aria-label="Limpiar búsqueda"
                className="absolute inset-y-0 right-0 inline-flex items-center gap-1 rounded-lg px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <X aria-hidden="true" className="size-4" />
                <span className="hidden sm:inline">Limpiar</span>
              </button>
            ) : null}
          </div>
        </form>

        {consultaActual.tipo === "monto" && montoSimulado !== null ? (
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="rounded-lg border border-border bg-accent/60 px-3 py-2.5 text-sm text-accent-foreground"
          >
            {simulacion.length === 0 ? (
              <p>No hay una tarifa vigente para ese monto de renta.</p>
            ) : (
              <div className="space-y-1.5">
                {simulacion.map((item) => (
                  <div key={item.tipoInmueble} className="space-y-0.5">
                    <p className="font-medium tabular-nums">
                      {simulacion.length > 1 ? `${item.titulo} · ` : ""}
                      Renta {formatCurrency(montoSimulado)} →{" "}
                      {formatearMontosSimulacion(item)} (sin IVA)
                    </p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      Total con IVA 16% (referencia):{" "}
                      {formatearMontosConIva(item)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </section>

      {mensaje ? (
        <p
          role="status"
          className="flex items-center gap-2 rounded-lg bg-status-approved px-3 py-2 text-sm font-medium text-status-approved-foreground"
        >
          <Check aria-hidden="true" className="size-4" />
          {mensaje}
        </p>
      ) : null}

      {!vacioReal ? (
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <p role="status" className="tabular-nums">
            Mostrando {totalFiltradas} de {totalTarifas} tarifas
          </p>
          <p>Montos en MXN sin IVA · Rangos (mín, máx]</p>
        </div>
      ) : null}

      {vacioReal ? (
        <div className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground shadow-card">
          No hay tarifas registradas en el tabulador.
        </div>
      ) : sinResultados ? (
        <div className="rounded-xl border border-border bg-card p-6 text-center shadow-card">
          <p className="text-sm font-medium text-foreground">Sin resultados</p>
          <p className="mt-1 text-sm text-muted-foreground">
            No hay tarifas que coincidan con la búsqueda o los filtros.
          </p>
          {hayFiltros ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={limpiarFiltros}
            >
              Limpiar búsqueda y filtros
            </Button>
          ) : null}
        </div>
      ) : (
        <div
          aria-busy={isPending}
          className={cn(
            "space-y-5 transition-opacity",
            isPending && "opacity-70",
          )}
        >
          {isPending ? (
            <p className="sr-only" role="status">
              Actualizando resultados…
            </p>
          ) : null}
          {comparativas.map((comparativa) => (
            <SeccionComparativa
              key={comparativa.tipoInmueble}
              comparativa={comparativa}
              esAdmin={esAdmin}
              montoResaltado={montoSimulado}
              onEditar={manejarEditar}
            />
          ))}
        </div>
      )}

      {tarifaEditando ? (
        <DialogoEdicionTarifa
          tarifa={tarifaEditando}
          onCerrar={() => setTarifaEditando(null)}
          onGuardada={manejarGuardada}
        />
      ) : null}
    </div>
  );
}

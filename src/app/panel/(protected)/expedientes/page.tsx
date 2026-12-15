import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  ESTATUS_CONTRACTUALES,
  estatusContractualBadgeClasses,
  estatusContractualLabels,
  estatusLabels,
  formatCurrency,
  formatDateOnly,
  obtenerEstatusContractual,
  tipoInmuebleLabels,
  tipoPolizaLabels,
} from "@/lib/format";
import type { Database } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Expedientes — Raíz y Forma",
};

type EstatusInterno = Database["public"]["Enums"]["estatus_expediente"];

const FILTROS_CONTRACTUALES: Record<string, EstatusInterno[]> = {
  incompleta: [
    "recibiendo_informacion",
    "en_revision",
    "completo_por_aprobar",
    "listo_para_investigacion",
  ],
  en_investigacion: ["en_investigacion"],
  aprobada: ["aprobado"],
  rechazada: ["observado"],
};

type FiltroContractual = keyof typeof FILTROS_CONTRACTUALES;

type Props = {
  searchParams: Promise<{ q?: string; estatus?: string }>;
};

export default async function ExpedientesPage({ searchParams }: Props) {
  await io();

  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const estatusParam =
    typeof params.estatus === "string" ? params.estatus : "";

  const filtroEstatus: FiltroContractual | null =
    estatusParam && estatusParam in FILTROS_CONTRACTUALES
      ? (estatusParam as FiltroContractual)
      : null;

  const supabase = await createClient();

  let query = supabase
    .from("expedientes")
    .select(
      "id, folio, tipo_inmueble, tipo_poliza, estatus, monto_renta, monto_poliza, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(100);

  if (q) {
    const qSeguro = q.replace(/[\\%_]/g, (char) => `\\${char}`);
    query = query.ilike("folio", `%${qSeguro}%`);
  }

  if (filtroEstatus) {
    query = query.in("estatus", FILTROS_CONTRACTUALES[filtroEstatus]);
  }

  const { data: expedientes } = await query;
  const lista = expedientes ?? [];
  const hayFiltros = Boolean(q || filtroEstatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            Expedientes
          </h1>
          <p className="text-sm text-muted-foreground">
            Alta, seguimiento y control de pólizas.
          </p>
        </div>
        <Link href="/panel/expedientes/nuevo" className={buttonVariants()}>
          Nuevo expediente
        </Link>
      </div>

      <form
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4 shadow-card"
      >
        <div className="min-w-56 flex-1 space-y-2">
          <Label htmlFor="q">Buscar por folio</Label>
          <Input
            id="q"
            name="q"
            defaultValue={q}
            placeholder="Ej. RF-2026-0012"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="estatus">Estatus contractual</Label>
          <Select
            id="estatus"
            name="estatus"
            defaultValue={filtroEstatus ?? ""}
            className="sm:w-52"
          >
            <option value="">Todos</option>
            {ESTATUS_CONTRACTUALES.map((opcion) => (
              <option key={opcion.value} value={opcion.value}>
                {opcion.label}
              </option>
            ))}
          </Select>
        </div>

        <Button type="submit" variant="outline">
          Filtrar
        </Button>

        {hayFiltros ? (
          <Link
            href="/panel/expedientes"
            className={buttonVariants({ variant: "ghost" })}
          >
            Limpiar
          </Link>
        ) : null}
      </form>

      {lista.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card p-10 text-center">
          {hayFiltros ? (
            <>
              <p className="text-sm text-muted-foreground">
                No hay expedientes con esos filtros.
              </p>
              <div className="mt-4">
                <Link
                  href="/panel/expedientes"
                  className={buttonVariants({ variant: "outline" })}
                >
                  Limpiar filtros
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Aún no hay expedientes registrados.
              </p>
              <div className="mt-4">
                <Link
                  href="/panel/expedientes/nuevo"
                  className={buttonVariants({ variant: "outline" })}
                >
                  Crear el primero
                </Link>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
          <table className="w-full text-left text-sm lg:min-w-[760px]">
            <thead className="border-b bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Folio</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">
                  Inmueble
                </th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">
                  Póliza
                </th>
                <th className="px-4 py-3 font-medium">Estatus contractual</th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">
                  Renta mensual
                </th>
                <th className="hidden px-4 py-3 font-medium xl:table-cell">
                  Monto póliza (sin IVA)
                </th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">
                  Creado
                </th>
              </tr>
            </thead>
            <tbody>
              {lista.map((expediente) => {
                const contractual = obtenerEstatusContractual(
                  expediente.estatus,
                );

                return (
                  <tr
                    key={expediente.id}
                    className="border-b last:border-0 hover:bg-muted/30"
                  >
                    <td className="px-4 py-3 font-medium">
                      <Link
                        href={`/panel/expedientes/${expediente.id}`}
                        className="text-primary underline underline-offset-4 hover:text-primary-hover"
                      >
                        {expediente.folio}
                      </Link>
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      {tipoInmuebleLabels[expediente.tipo_inmueble] ??
                        expediente.tipo_inmueble}
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      {tipoPolizaLabels[expediente.tipo_poliza] ??
                        expediente.tipo_poliza}
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <span
                          data-testid="estatus-contractual"
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${estatusContractualBadgeClasses[contractual]}`}
                        >
                          {estatusContractualLabels[contractual]}
                        </span>
                        <p className="text-xs text-muted-foreground">
                          Interno:{" "}
                          {estatusLabels[expediente.estatus] ??
                            expediente.estatus}
                        </p>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      {formatCurrency(expediente.monto_renta)}
                    </td>
                    <td className="hidden px-4 py-3 xl:table-cell">
                      {formatCurrency(expediente.monto_poliza)}
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      {formatDateOnly(expediente.created_at.slice(0, 10))}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

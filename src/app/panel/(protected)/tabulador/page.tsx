import type { Metadata } from "next";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  filtrarTabulador,
  normalizarParametrosTabulador,
  normalizarTarifa,
  type TarifaTabulador,
} from "@/lib/tabulador";
import { TabuladorVista } from "./tabulador-vista";

export const instant = false;

export const metadata: Metadata = {
  title: "Tabulador — Raíz y Forma",
};

const SELECT_TARIFA =
  "id, tipo_inmueble, tipo_poliza, rango_renta_min, rango_renta_max, monto_poliza, vigente_desde, vigente_hasta" as const;

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function TabuladorPage({ searchParams }: Props) {
  await io();

  const params = await searchParams;
  const parametros = normalizarParametrosTabulador(params);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/panel/login");
  }

  const [perfilRespuesta, tarifasRespuesta] = await Promise.all([
    supabase
      .from("profiles")
      .select("rol, activo")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("tabulador_poliza")
      .select(SELECT_TARIFA)
      .order("rango_renta_min", { ascending: true })
      .order("id", { ascending: true }),
  ]);

  const esAdmin =
    perfilRespuesta.data?.activo === true &&
    perfilRespuesta.data.rol === "admin";

  if (tarifasRespuesta.error) {
    console.error(
      "Error al cargar tabulador:",
      tarifasRespuesta.error.code,
      tarifasRespuesta.error.message,
    );
  }

  const tarifas: TarifaTabulador[] = (tarifasRespuesta.data ?? [])
    .map((fila) => normalizarTarifa(fila))
    .filter((fila): fila is TarifaTabulador => fila !== null);

  const filtradas = filtrarTabulador(tarifas, parametros);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          Tabulador de póliza
        </h1>
        <p className="text-sm text-muted-foreground">
          Tarifas por tipo de inmueble, póliza y rango de renta.
        </p>
      </div>

      {tarifasRespuesta.error ? (
        <div
          role="alert"
          className="rounded-xl border border-border bg-card p-4 text-sm text-destructive shadow-card"
        >
          No se pudo cargar el tabulador. Intenta de nuevo.
        </div>
      ) : (
        <TabuladorVista
          parametros={parametros}
          tarifas={filtradas}
          totalTarifas={tarifas.length}
          totalFiltradas={filtradas.length}
          esAdmin={esAdmin}
        />
      )}
    </div>
  );
}

import type { Metadata } from "next";
import { io } from "next/cache";
import {
  COLUMNA_ORDEN,
  construirCondicionesBusqueda,
  construirPatronIlike,
  derivarFilaLista,
  FILTROS_ESTATUS,
  normalizarParametrosLista,
  TAMANO_PAGINA,
  type ConteosKpi,
  type ExpedienteListaFila,
} from "@/lib/expedientes-listado";
import { ESTATUS_CONTRACTUALES } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { ExpedientesVista } from "./expedientes-vista";

export const instant = false;

export const metadata: Metadata = {
  title: "Expedientes — Raíz y Forma",
};

const SELECT_LISTA =
  "id, folio, tipo_inmueble, tipo_poliza, estatus, monto_renta, monto_poliza, created_at, asesor:asesores(nombre), actores(rol, nombre, datos)" as const;

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ExpedientesPage({ searchParams }: Props) {
  await io();

  const params = await searchParams;
  const parametros = normalizarParametrosLista(params);

  const supabase = await createClient();

  let filtroBusqueda: string | null = null;

  if (parametros.q) {
    const patron = construirPatronIlike(parametros.q);

    const [actoresPorNombre, actoresPorDireccion, asesoresPorNombre] =
      await Promise.all([
        supabase
          .from("actores")
          .select("expediente_id")
          .ilike("nombre", patron),
        supabase
          .from("actores")
          .select("expediente_id")
          .ilike("datos->>inmueble_direccion", patron),
        supabase.from("asesores").select("id").ilike("nombre", patron),
      ]);

    const idsExpedientes = [
      ...(actoresPorNombre.data ?? []).map((actor) => actor.expediente_id),
      ...(actoresPorDireccion.data ?? []).map((actor) => actor.expediente_id),
    ];
    const idsAsesores = (asesoresPorNombre.data ?? []).map(
      (asesor) => asesor.id,
    );

    filtroBusqueda = construirCondicionesBusqueda(
      parametros.q,
      idsExpedientes,
      idsAsesores,
    ).join(",");
  }

  function crearConsultaConteo() {
    let consulta = supabase
      .from("expedientes")
      .select("id", { count: "exact", head: true });

    if (filtroBusqueda) {
      consulta = consulta.or(filtroBusqueda);
    }

    return consulta;
  }

  function crearConsultaLista(desde: number, hasta: number) {
    let consulta = supabase
      .from("expedientes")
      .select(SELECT_LISTA, { count: "exact" })
      .order(COLUMNA_ORDEN[parametros.orden], {
        ascending: parametros.dir === "asc",
        nullsFirst: false,
      })
      .order("id", { ascending: true })
      .range(desde, hasta);

    if (filtroBusqueda) {
      consulta = consulta.or(filtroBusqueda);
    }

    if (parametros.estatus) {
      consulta = consulta.in(
        "estatus",
        FILTROS_ESTATUS[parametros.estatus],
      );
    }

    return consulta;
  }

  const desde = (parametros.pagina - 1) * TAMANO_PAGINA;
  const hasta = desde + TAMANO_PAGINA - 1;

  const [respuestaLista, ...respuestasConteo] = await Promise.all([
    crearConsultaLista(desde, hasta),
    crearConsultaConteo(),
    ...ESTATUS_CONTRACTUALES.map((opcion) =>
      crearConsultaConteo().in("estatus", FILTROS_ESTATUS[opcion.value]),
    ),
  ]);

  const total = respuestaLista.count ?? 0;
  const totalPaginas = Math.max(1, Math.ceil(total / TAMANO_PAGINA));
  let paginaEfectiva = parametros.pagina;
  let filas = (respuestaLista.data ?? []) as unknown as ExpedienteListaFila[];

  if (total > 0 && parametros.pagina > totalPaginas) {
    paginaEfectiva = totalPaginas;
    const desdeAjustado = (paginaEfectiva - 1) * TAMANO_PAGINA;
    const { data: filasAjustadas } = await crearConsultaLista(
      desdeAjustado,
      desdeAjustado + TAMANO_PAGINA - 1,
    );
    filas = (filasAjustadas ?? []) as unknown as ExpedienteListaFila[];
  } else if (total === 0) {
    paginaEfectiva = 1;
  }

  const conteos: ConteosKpi = {
    total: respuestasConteo[0]?.count ?? 0,
    incompleta: 0,
    en_investigacion: 0,
    aprobada: 0,
    rechazada: 0,
  };

  ESTATUS_CONTRACTUALES.forEach((opcion, indice) => {
    conteos[opcion.value] = respuestasConteo[indice + 1]?.count ?? 0;
  });

  const filasVista = filas.map(derivarFilaLista);
  const parametrosVista = { ...parametros, pagina: paginaEfectiva };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          Expedientes
        </h1>
        <p className="text-sm text-muted-foreground">
          Alta, seguimiento y control de pólizas.
        </p>
      </div>

      <ExpedientesVista
        parametros={parametrosVista}
        filas={filasVista}
        conteos={conteos}
        total={total}
        totalPaginas={totalPaginas}
        tamanoPagina={TAMANO_PAGINA}
      />
    </div>
  );
}

import type { Metadata } from "next";
import { io } from "next/cache";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ExpedienteForm } from "./expediente-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Nuevo expediente — Raíz y Forma",
};

export default async function NuevoExpedientePage() {
  await io();

  const supabase = await createClient();
  const { data: asesores } = await supabase
    .from("asesores")
    .select("nombre")
    .eq("activo", true)
    .order("nombre", { ascending: true });

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link
          href="/panel/expedientes"
          className="text-sm font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
        >
          ← Expedientes
        </Link>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">
          Nuevo expediente
        </h1>
        <p className="text-sm text-muted-foreground">
          Captura los datos básicos y los contactos de los tres actores. Se
          generará un enlace personal para cada uno.
        </p>
      </div>

      <ExpedienteForm asesores={asesores ?? []} />
    </div>
  );
}

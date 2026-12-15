import type { Metadata } from "next";
import { io } from "next/cache";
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

  return <ExpedienteForm asesores={asesores ?? []} />;
}

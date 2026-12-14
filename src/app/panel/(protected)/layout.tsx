import { io } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";

export const instant = false;

const rolLabel: Record<string, string> = {
  admin: "Administrador",
  operador: "Operador",
};

export default async function PanelLayout({ children }: { children: ReactNode }) {
  // Supabase Auth consulta la hora del sistema; debe correr en request time.
  await io();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/panel/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("nombre, correo, rol, activo")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!profile || !profile.activo) {
    return (
      <main className="flex min-h-svh flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
          Raíz y Forma
        </p>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Cuenta pendiente de activación
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Tu cuenta {user.email ? `(${user.email}) ` : ""}está registrada, pero
          un administrador debe activar tu acceso.
        </p>
        <form action={signOut}>
          <Button type="submit" variant="outline">
            Cerrar sesión
          </Button>
        </form>
      </main>
    );
  }

  const nombre = profile.nombre.trim() || user.email || "Usuario";
  const correo = profile.correo || user.email || "";

  return (
    <div className="flex min-h-svh flex-1 flex-col">
      <header className="border-b bg-background">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/panel/expedientes"
              className="font-heading text-xl font-semibold tracking-tight"
            >
              Raíz y Forma
            </Link>
            <span className="hidden text-xs uppercase tracking-[0.2em] text-muted-foreground sm:inline">
              Panel
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-none">{nombre}</p>
              <p className="text-xs text-muted-foreground">
                {correo} · {rolLabel[profile.rol] ?? profile.rol}
              </p>
            </div>
            <form action={signOut}>
              <Button type="submit" variant="outline" size="sm">
                Cerrar sesión
              </Button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 md:flex-row">
        <nav
          aria-label="Navegación del panel"
          className="flex gap-2 md:w-48 md:flex-col"
        >
          <Link
            href="/panel/expedientes"
            className="rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            Expedientes
          </Link>
        </nav>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

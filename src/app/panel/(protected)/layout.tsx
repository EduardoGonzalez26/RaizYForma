import { io } from "next/cache";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "./actions";
import { CtaNuevoExpediente } from "./cta-nuevo-expediente";
import { MenuUsuario } from "./menu-usuario";
import { NavPanel } from "./nav-panel";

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

  const correoPerfil = profile.correo?.trim() ?? "";
  const correoAuth = user.email?.trim() ?? "";
  const correo = correoPerfil || correoAuth;
  const nombrePerfil = profile.nombre?.trim() ?? "";
  const rolLegible = rolLabel[profile.rol] ?? profile.rol;
  const nombreCoincideConCorreo =
    nombrePerfil.length > 0 &&
    [correoPerfil, correoAuth].some(
      (candidato) =>
        candidato.length > 0 &&
        candidato.toLowerCase() === nombrePerfil.toLowerCase(),
    );
  const nombrePrincipal =
    nombrePerfil && !nombreCoincideConCorreo ? nombrePerfil : rolLegible;

  return (
    <div className="flex min-h-svh flex-1 flex-col">
      <a
        href="#contenido-panel"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Saltar al contenido
      </a>
      <header className="border-b border-border border-t-4 border-t-primary bg-card">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/panel/expedientes"
              aria-label="Raíz y Forma — Expedientes"
              className="inline-flex items-center rounded-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <Image
                src="/raiz-y-forma-logo.png"
                alt="Raíz y Forma"
                width={2814}
                height={580}
                className="hidden h-auto w-[220px] md:block"
              />
              <span className="font-heading text-xl font-semibold tracking-tight text-primary sm:text-2xl md:hidden">
                Raíz y Forma
              </span>
            </Link>
            <span className="hidden text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground xl:inline">
              Panel
            </span>
          </div>

          <Suspense fallback={null}>
            <NavPanel />
          </Suspense>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <Suspense fallback={null}>
              <CtaNuevoExpediente />
            </Suspense>
            <MenuUsuario
              nombre={nombrePrincipal}
              correo={correo}
              rol={rolLegible}
            />
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <main id="contenido-panel" tabIndex={-1} className="min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}

"use client";

import { ChevronDown, LogOut } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";
import { signOut } from "./actions";

type MenuUsuarioProps = {
  nombre: string;
  correo: string;
  rol: string;
};

function obtenerIniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);

  if (palabras.length === 0) {
    return "?";
  }

  const primera = palabras[0]?.[0] ?? "";
  const segunda = palabras.length > 1 ? (palabras[1]?.[0] ?? "") : "";

  return `${primera}${segunda}`.toUpperCase();
}

export function MenuUsuario({ nombre, correo, rol }: MenuUsuarioProps) {
  const [abierto, setAbierto] = useState(false);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!abierto) {
      return;
    }

    function manejarTecla(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        setAbierto(false);
        botonRef.current?.focus();
      }
    }

    function manejarClickFuera(event: PointerEvent) {
      const objetivo = event.target;
      if (
        objetivo instanceof Node &&
        !contenedorRef.current?.contains(objetivo)
      ) {
        setAbierto(false);
      }
    }

    document.addEventListener("keydown", manejarTecla);
    document.addEventListener("pointerdown", manejarClickFuera);

    const primerItem =
      menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
    primerItem?.focus();

    return () => {
      document.removeEventListener("keydown", manejarTecla);
      document.removeEventListener("pointerdown", manejarClickFuera);
    };
  }, [abierto]);

  const iniciales = obtenerIniciales(nombre);

  return (
    <div ref={contenedorRef} className="relative">
      <button
        ref={botonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={menuId}
        aria-label={`Menú de perfil de ${nombre}`}
        onClick={() => setAbierto((actual) => !actual)}
        className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-background px-1.5 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring md:h-10"
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-primary"
        >
          {iniciales}
        </span>
        <span className="hidden min-w-0 flex-col lg:flex">
          <span className="max-w-36 truncate text-sm font-medium leading-tight text-foreground">
            {nombre}
          </span>
          {correo ? (
            <span className="max-w-36 truncate text-xs leading-tight text-muted-foreground">
              {correo}
            </span>
          ) : null}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 shrink-0 text-muted-foreground transition-transform",
            abierto && "rotate-180",
          )}
        />
      </button>

      {abierto ? (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Perfil"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-border bg-popover p-1.5 shadow-lg"
        >
          <div role="none" className="space-y-0.5 px-2.5 py-2">
            <p className="truncate text-sm font-semibold text-popover-foreground">
              {nombre}
            </p>
            {correo ? (
              <p className="truncate text-xs text-muted-foreground">{correo}</p>
            ) : null}
            {nombre !== rol ? (
              <p className="pt-1 text-xs font-medium text-muted-foreground">
                {rol}
              </p>
            ) : null}
          </div>
          <div role="none" className="mt-1 border-t border-border pt-1.5">
            <form action={signOut}>
              <button
                type="submit"
                role="menuitem"
                className="flex h-11 w-full items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-destructive md:h-10"
              >
                <LogOut aria-hidden="true" className="size-4" />
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}

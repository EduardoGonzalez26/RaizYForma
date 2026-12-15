"use client";

import { cn } from "cn";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/panel/expedientes", etiqueta: "Expedientes" },
  { href: "/panel/tabulador", etiqueta: "Tabulador" },
] as const;

export function NavPanel() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación del panel"
      className="order-last w-full sm:order-none sm:w-auto"
    >
      <ul className="flex flex-wrap items-center gap-1">
        {ENLACES.map((enlace) => {
          const activo =
            pathname === enlace.href ||
            pathname.startsWith(`${enlace.href}/`);

          return (
            <li key={enlace.href}>
              <Link
                href={enlace.href}
                aria-current={activo ? "page" : undefined}
                className={cn(
                  "inline-flex h-11 items-center rounded-lg px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:h-9",
                  activo
                    ? "bg-secondary font-semibold text-primary hover:bg-secondary/80"
                    : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {enlace.etiqueta}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

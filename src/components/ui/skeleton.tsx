import type { ComponentProps } from "react";
import { cn } from "cn";

/**
 * Primitiva de esqueleto con tono piedra cálido y brillo sutil.
 * Por defecto es decorativa (`aria-hidden`); el contenedor de la página
 * anuncia la carga con `role="status"` y texto `sr-only`.
 */
export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn("skeleton-shimmer rounded-md bg-muted", className)}
      {...props}
    />
  );
}

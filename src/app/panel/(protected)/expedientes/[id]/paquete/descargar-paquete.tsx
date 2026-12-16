import { Download } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export function DescargarPaqueteBoton({
  expedienteId,
}: {
  expedienteId: string;
}) {
  return (
    <a
      href={`/panel/expedientes/${expedienteId}/paquete/descargar`}
      className={buttonVariants()}
    >
      <Download className="size-4" aria-hidden="true" />
      Descargar paquete ZIP
    </a>
  );
}

import { parsearAvisoPrivacidad } from "@/lib/aviso-privacidad";

export function AvisoParrafos({
  className,
}: {
  className?: string;
}) {
  const parrafos = parsearAvisoPrivacidad();

  return (
    <div className={className ?? "space-y-3 text-sm leading-relaxed"}>
      {parrafos.map((parrafo, index) =>
        parrafo.titulo ? (
          <p key={index}>
            <strong className="font-semibold text-foreground">
              {parrafo.titulo}:
            </strong>{" "}
            {parrafo.contenido}
          </p>
        ) : (
          <p key={index}>{parrafo.texto}</p>
        ),
      )}
    </div>
  );
}

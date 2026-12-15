"use client";

import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  agregarMotivoNota,
  MOTIVOS_CORRECCION,
} from "@/lib/revision-documentos";

export function NotaCorreccion({
  id,
  value,
  onChange,
  disabled = false,
  rows = 2,
}: {
  id: string;
  value: string;
  onChange: (valor: string) => void;
  disabled?: boolean;
  rows?: number;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>Nota para el actor</Label>
      <div
        className="flex flex-wrap gap-1.5"
        role="group"
        aria-label="Motivos frecuentes"
      >
        {MOTIVOS_CORRECCION.map((motivo) => (
          <button
            key={motivo}
            type="button"
            onClick={() => onChange(agregarMotivoNota(value, motivo))}
            disabled={disabled}
            className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            {motivo}
          </button>
        ))}
      </div>
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        maxLength={500}
        rows={rows}
        disabled={disabled}
        placeholder="Indica qué debe corregir el actor (opcional)"
        className="text-base md:text-sm"
      />
    </div>
  );
}

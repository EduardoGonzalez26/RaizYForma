"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "cn";

export type BrandLoaderVariant = "fullscreen" | "section" | "inline";

type BrandLoaderProps = {
  variant?: BrandLoaderVariant;
  texto?: string;
  delayMs?: number;
  className?: string;
};

const RETRASO_POR_DEFECTO_MS = 150;

const CLASES_CONTENEDOR: Record<BrandLoaderVariant, string> = {
  fullscreen:
    "fixed inset-0 z-40 flex flex-col items-center justify-center gap-5 bg-background px-6 py-12 text-center",
  section:
    "flex min-h-60 flex-col items-center justify-center gap-4 rounded-xl border border-border bg-card p-8 text-center shadow-card",
  inline: "inline-flex items-center gap-2 align-middle",
};

const CLASES_ANILLO: Record<BrandLoaderVariant, string> = {
  fullscreen: "size-24",
  section: "size-20",
  inline: "size-9",
};

const CLASES_CHIP: Record<BrandLoaderVariant, string> = {
  fullscreen: "size-16",
  section: "size-14",
  inline: "size-7",
};

const TAMANO_ISOTIPO: Record<BrandLoaderVariant, { width: number; height: number; className: string }> = {
  fullscreen: { width: 44, height: 44, className: "size-11" },
  section: { width: 38, height: 38, className: "size-[38px]" },
  inline: { width: 18, height: 18, className: "size-[18px]" },
};

export function BrandLoader({
  variant = "fullscreen",
  texto,
  delayMs,
  className,
}: BrandLoaderProps) {
  const retraso =
    delayMs ??
    (variant === "fullscreen" ? RETRASO_POR_DEFECTO_MS : 0);
  const [visibleTrasRetraso, setVisibleTrasRetraso] = useState(false);
  const visible = retraso <= 0 || visibleTrasRetraso;

  useEffect(() => {
    if (retraso <= 0) {
      return;
    }

    const temporizador = setTimeout(() => {
      setVisibleTrasRetraso(true);
    }, retraso);

    return () => clearTimeout(temporizador);
  }, [retraso]);

  if (!visible) {
    return null;
  }

  const etiqueta = texto?.trim();
  const esInline = variant === "inline";
  const isotipo = TAMANO_ISOTIPO[variant];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      data-variant={variant}
      className={cn(CLASES_CONTENEDOR[variant], className)}
    >
      <div
        aria-hidden="true"
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-full",
          CLASES_ANILLO[variant],
        )}
      >
        <span className="absolute inset-0 rounded-full border border-primary/15" />
        <span className="brand-loader-pulso absolute inset-1.5 rounded-full bg-accent/70" />
        <svg
          viewBox="0 0 100 100"
          className="brand-loader-anillo absolute inset-0 size-full"
          aria-hidden="true"
          focusable="false"
        >
          <circle
            cx="50"
            cy="50"
            r="47"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="48 248"
          />
        </svg>
        <span
          className={cn(
            "relative flex items-center justify-center rounded-full border border-border bg-card shadow-card",
            CLASES_CHIP[variant],
          )}
        >
          <Image
            src="/raiz-y-forma-isotipo.png"
            alt=""
            width={isotipo.width}
            height={isotipo.height}
            aria-hidden="true"
            className={cn("object-contain", isotipo.className)}
          />
        </span>
      </div>

      {etiqueta ? (
        esInline ? (
          <span className="text-sm text-muted-foreground">{etiqueta}</span>
        ) : (
          <p
            className={cn(
              "font-heading font-medium tracking-tight text-primary",
              variant === "fullscreen" ? "text-xl" : "text-lg",
            )}
          >
            {etiqueta}
          </p>
        )
      ) : (
        <span className="sr-only">Cargando…</span>
      )}
    </div>
  );
}

"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  claveUbicacionNavegacion,
  debeMostrarLoaderNavegacion,
} from "@/lib/navegacion-loader";

const DURACION_SEGURIDAD_MS = 9000;
const DURACION_COMPLETADO_MS = 260;
const DURACION_AVANCE_MS = 40;
const ANCHO_INICIAL = 8;
const ANCHO_AVANCE = 82;

type Fase = "inactivo" | "activa" | "completa";

export function TopNavigationLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const ubicacion = claveUbicacionNavegacion(
    pathname ?? "",
    searchParams?.toString() ?? "",
  );

  const [fase, setFase] = useState<Fase>("inactivo");
  const [ancho, setAncho] = useState(0);
  const activoRef = useRef(false);
  const ubicacionAnteriorRef = useRef(ubicacion);
  const temporizadorSeguridadRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const temporizadorAvanceRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const temporizadorOcultarRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const limpiarTemporizador = useCallback(
    (ref: { current: ReturnType<typeof setTimeout> | null }) => {
      if (ref.current) {
        clearTimeout(ref.current);
        ref.current = null;
      }
    },
    [],
  );

  const completar = useCallback(() => {
    if (!activoRef.current) {
      return;
    }

    activoRef.current = false;
    limpiarTemporizador(temporizadorSeguridadRef);
    limpiarTemporizador(temporizadorAvanceRef);
    limpiarTemporizador(temporizadorOcultarRef);

    setFase("completa");
    setAncho(100);

    temporizadorOcultarRef.current = setTimeout(() => {
      temporizadorOcultarRef.current = null;
      setFase("inactivo");
      setAncho(0);
    }, DURACION_COMPLETADO_MS);
  }, [limpiarTemporizador]);

  const iniciar = useCallback(() => {
    limpiarTemporizador(temporizadorSeguridadRef);

    if (activoRef.current) {
      temporizadorSeguridadRef.current = setTimeout(() => {
        temporizadorSeguridadRef.current = null;
        completar();
      }, DURACION_SEGURIDAD_MS);
      return;
    }

    activoRef.current = true;
    limpiarTemporizador(temporizadorOcultarRef);
    limpiarTemporizador(temporizadorAvanceRef);

    setFase("activa");
    setAncho(ANCHO_INICIAL);

    temporizadorAvanceRef.current = setTimeout(() => {
      temporizadorAvanceRef.current = null;
      setAncho(ANCHO_AVANCE);
    }, DURACION_AVANCE_MS);

    temporizadorSeguridadRef.current = setTimeout(() => {
      temporizadorSeguridadRef.current = null;
      completar();
    }, DURACION_SEGURIDAD_MS);
  }, [completar, limpiarTemporizador]);

  useEffect(() => {
    function manejarClick(event: MouseEvent) {
      const objetivo = event.target;
      if (!(objetivo instanceof Element)) {
        return;
      }

      const ancla = objetivo.closest("a[href]");
      if (!(ancla instanceof HTMLAnchorElement)) {
        return;
      }

      if (ancla.dataset.noNavLoader !== undefined) {
        return;
      }

      const debe = debeMostrarLoaderNavegacion({
        href: ancla.getAttribute("href"),
        target: ancla.getAttribute("target"),
        download: ancla.hasAttribute("download"),
        button: event.button,
        metaKey: event.metaKey,
        ctrlKey: event.ctrlKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
        defaultPrevented: event.defaultPrevented,
        urlActual: {
          pathname: window.location.pathname,
          search: window.location.search,
        },
        origen: window.location.origin,
      });

      if (debe) {
        iniciar();
      }
    }

    document.addEventListener("click", manejarClick, true);
    return () => document.removeEventListener("click", manejarClick, true);
  }, [iniciar]);

  useEffect(() => {
    if (ubicacionAnteriorRef.current === ubicacion) {
      return;
    }

    ubicacionAnteriorRef.current = ubicacion;

    if (activoRef.current) {
      completar();
    }
  }, [ubicacion, completar]);

  useEffect(() => {
    function manejarPopstate() {
      if (activoRef.current) {
        completar();
      }
    }

    window.addEventListener("popstate", manejarPopstate);
    return () => window.removeEventListener("popstate", manejarPopstate);
  }, [completar]);

  useEffect(() => {
    return () => {
      limpiarTemporizador(temporizadorSeguridadRef);
      limpiarTemporizador(temporizadorAvanceRef);
      limpiarTemporizador(temporizadorOcultarRef);
      activoRef.current = false;
    };
  }, [limpiarTemporizador]);

  return (
    <>
      {fase !== "inactivo" ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px]"
        >
          <div
            className="top-loader-barra"
            style={{
              width: `${ancho}%`,
              opacity: 1,
              transitionProperty: "width, opacity",
              transitionDuration:
                fase === "completa" ? "180ms, 120ms" : "6500ms, 160ms",
              transitionTimingFunction:
                fase === "completa"
                  ? "ease-out"
                  : "cubic-bezier(0.15, 0.65, 0.25, 1)",
            }}
          >
            <span className="top-loader-brillo" />
          </div>
        </div>
      ) : null}
      <span
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {fase === "activa" ? "Cargando página…" : ""}
      </span>
    </>
  );
}

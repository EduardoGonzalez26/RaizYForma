import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BrandLoader } from "./brand-loader";

vi.mock("next/image", () => ({
  default: (props: React.ComponentProps<"img">) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} alt={props.alt ?? ""} />;
  },
}));

describe("BrandLoader", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("se muestra de inmediato con delayMs=0 y anuncia el texto", () => {
    render(<BrandLoader variant="fullscreen" delayMs={0} texto="Cargando portal…" />);

    const estado = screen.getByRole("status");
    expect(estado).toHaveTextContent("Cargando portal…");
    expect(estado).toHaveAttribute("aria-live", "polite");
    expect(estado.querySelector("img")).toHaveAttribute(
      "src",
      "/raiz-y-forma-isotipo.png",
    );
  });

  it("respeta el retraso inicial y limpia el temporizador al desmontar", () => {
    vi.useFakeTimers();
    const { unmount } = render(
      <BrandLoader variant="fullscreen" texto="Preparando…" />,
    );

    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(149);
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole("status")).toHaveTextContent("Preparando…");

    unmount();
  });

  it("no deja timers pendientes si se desmonta antes del retraso", () => {
    vi.useFakeTimers();
    const { unmount } = render(<BrandLoader variant="section" delayMs={120} />);
    unmount();

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("usa texto accesible por defecto cuando no se pasa texto", () => {
    render(<BrandLoader variant="inline" delayMs={0} />);

    expect(screen.getByRole("status")).toHaveTextContent("Cargando…");
  });
});

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { limpiarMoneda } from "@/lib/moneda";
import { MoneyInput } from "./money-input";

afterEach(() => {
  cleanup();
});

describe("MoneyInput", () => {
  it("muestra prefijo, sufijo y separadores conservando el name", () => {
    const onValueChange = vi.fn();

    render(
      <form>
        <MoneyInput
          id="monto_renta"
          name="monto_renta"
          prefix="$"
          suffix="MXN"
          placeholder="10,000"
          onValueChange={onValueChange}
          aria-label="Monto de renta"
        />
      </form>,
    );

    const input = screen.getByLabelText("Monto de renta");
    expect(input).toHaveAttribute("name", "monto_renta");
    expect(input).toHaveAttribute("placeholder", "10,000");
    expect(screen.getByText("$")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("MXN")).toHaveAttribute("aria-hidden", "true");

    fireEvent.change(input, { target: { value: "10000" } });
    expect(input).toHaveValue("10,000");
    expect(onValueChange).toHaveBeenLastCalledWith("10000");

    const formData = new FormData(input.closest("form") as HTMLFormElement);
    expect(limpiarMoneda(String(formData.get("monto_renta")))).toBe("10000");
  });

  it("reenvía aria-invalid, aria-describedby y onBlur", () => {
    const onBlur = vi.fn();

    render(
      <MoneyInput
        id="monto"
        name="monto"
        prefix="$"
        aria-label="Monto"
        aria-invalid
        aria-describedby="monto-error"
        onBlur={onBlur}
      />,
    );

    const input = screen.getByLabelText("Monto");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute("aria-describedby", "monto-error");

    fireEvent.blur(input);
    expect(onBlur).toHaveBeenCalledTimes(1);
  });
});

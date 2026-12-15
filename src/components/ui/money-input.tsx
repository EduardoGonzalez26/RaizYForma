"use client";

import { useState, type ChangeEvent } from "react";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import { formatearMoneda, normalizarMoneda } from "@/lib/moneda";

type MoneyInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "id" | "name" | "type" | "value" | "defaultValue" | "onChange"
> & {
  id: string;
  name: string;
  defaultValue?: string | number;
  prefix?: string;
  suffix?: string;
  onValueChange?: (raw: string) => void;
};

export function MoneyInput({
  id,
  name,
  defaultValue = "",
  placeholder,
  disabled,
  className,
  required,
  prefix,
  suffix,
  onValueChange,
  ...rest
}: MoneyInputProps) {
  const [raw, setRaw] = useState(() =>
    normalizarMoneda(String(defaultValue ?? "")),
  );
  const formateado = raw ? formatearMoneda(raw) : "";
  const visible = prefix ? formateado.replace(/^\$/, "") : formateado;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const siguiente = normalizarMoneda(event.target.value);
    setRaw(siguiente);
    onValueChange?.(siguiente);
  }

  if (!prefix && !suffix) {
    return (
      <Input
        id={id}
        name={name}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={formateado}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className={className}
        onChange={handleChange}
        {...rest}
      />
    );
  }

  return (
    <div className="relative">
      {prefix ? (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground",
            disabled && "opacity-50",
          )}
        >
          {prefix}
        </span>
      ) : null}
      <Input
        id={id}
        name={name}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={visible}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        className={cn(
          "tabular-nums",
          prefix && "pl-7",
          suffix && "pr-14",
          className,
        )}
        onChange={handleChange}
        {...rest}
      />
      {suffix ? (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted-foreground",
            disabled && "opacity-50",
          )}
        >
          {suffix}
        </span>
      ) : null}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { formatearMoneda, normalizarMoneda } from "@/lib/moneda";

export function MoneyInput({
  id,
  name,
  defaultValue = "",
  placeholder,
  disabled,
  className,
  required,
}: {
  id: string;
  name: string;
  defaultValue?: string | number;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  required?: boolean;
}) {
  const [raw, setRaw] = useState(() =>
    normalizarMoneda(String(defaultValue ?? "")),
  );

  return (
    <Input
      id={id}
      name={name}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={raw ? formatearMoneda(raw) : ""}
      placeholder={placeholder}
      disabled={disabled}
      required={required}
      className={className}
      onChange={(event) => setRaw(normalizarMoneda(event.target.value))}
    />
  );
}

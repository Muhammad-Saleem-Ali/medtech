"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { maxQuantity } from "@/lib/shop/model";

export function QuantityStepper({ value, onChange, label, disabled = false, compact = false }: {
  value: number;
  onChange: (quantity: number) => void | Promise<unknown>;
  label: string;
  disabled?: boolean;
  compact?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const displayed = draft ?? String(value);

  const parsed = Number(displayed);
  const current = displayed && Number.isInteger(parsed) && parsed >= 1 && parsed <= maxQuantity ? parsed : value;

  function commit(quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity) {
      setDraft(null);
      return;
    }
    setDraft(null);
    if (quantity !== value) void onChange(quantity);
  }

  return (
    <div className={`quantity-stepper${compact ? " quantity-stepper--compact" : ""}`} role="group" aria-label={`Quantity for ${label}`}>
      <button type="button" disabled={disabled || current <= 1} aria-label={`Decrease quantity for ${label}`}
        onClick={() => commit(current - 1)}><Minus size={17} aria-hidden="true" /></button>
      <input type="number" inputMode="numeric" min={1} max={maxQuantity} step={1} value={displayed} disabled={disabled}
        aria-label={`Quantity for ${label}`} onChange={(event) => setDraft(event.target.value)}
        onBlur={(event) => {
          if (event.relatedTarget instanceof HTMLElement && event.currentTarget.parentElement?.contains(event.relatedTarget)) return;
          commit(Number(displayed));
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            event.currentTarget.blur();
          }
        }} />
      <button type="button" disabled={disabled || current >= maxQuantity} aria-label={`Increase quantity for ${label}`}
        onClick={() => commit(current + 1)}><Plus size={17} aria-hidden="true" /></button>
    </div>
  );
}

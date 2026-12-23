"use client";

import { useState, type ReactNode } from "react";
import { input } from "./format";
import { parseNumber } from "./model";

export function Card({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`fp-card ${className}`}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function Switch({ label, detail, on, onChange }: {
  label: string;
  detail?: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button type="button" role="switch" aria-checked={on} className="fp-switch" onClick={() => onChange(!on)}>
      <span>
        {label}
        {detail && <small>{detail}</small>}
      </span>
    </button>
  );
}

export function Choices<T extends string | number>({ options, value, onChange }: {
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="fp-buttons fp-buttons--even">
      {options.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>{label}</button>
      ))}
    </div>
  );
}

export function NumberField({ label, unit, value, onChange }: {
  label: string;
  unit?: string;
  value: number;
  onChange: (value: number) => void;
}) {
  // The text while typing, so "2," is not reformatted under the cursor.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className={unit ? "fp-field" : "fp-field fp-field--stacked"}>
      <span>
        {label}
        {unit && <small>{unit}</small>}
      </span>
      <input
        type="text"
        inputMode="decimal"
        value={draft ?? input(value)}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          setDraft(e.target.value);
          const parsed = parseNumber(e.target.value);
          if (Number.isFinite(parsed)) onChange(parsed);
        }}
        onBlur={() => setDraft(null)}
      />
    </label>
  );
}

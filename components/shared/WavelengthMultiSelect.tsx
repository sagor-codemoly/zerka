"use client";

import * as React from "react";
import { WAVELENGTHS } from "@/lib/constants/wavelengths";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = {
  value: string[];
  onChange: (v: string[]) => void;
};

export function WavelengthMultiSelect({ value, onChange }: Props) {
  const [custom, setCustom] = React.useState("");

  const toggle = (wl: string) => {
    onChange(
      value.includes(wl) ? value.filter((x) => x !== wl) : sortLowToHigh([...value, wl])
    );
  };

  const addCustom = () => {
    const trimmed = custom.trim();
    if (!trimmed) return;
    if (value.includes(trimmed)) return;
    onChange(sortLowToHigh([...value, trimmed]));
    setCustom("");
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {WAVELENGTHS.map((wl) => (
          <button
            key={wl}
            type="button"
            onClick={() => toggle(wl)}
            className={cn(
              "rounded-full border border-input px-3 py-1 text-xs",
              value.includes(wl)
                ? "bg-primary text-primary-foreground"
                : "bg-card text-foreground hover:bg-muted"
            )}
          >
            {wl}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Egen våglängd (nm)"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          className="flex-1"
        />
        <button
          type="button"
          onClick={addCustom}
          className="h-11 rounded-lg border border-input px-3 text-sm hover:bg-muted"
        >
          Lägg till
        </button>
      </div>
    </div>
  );
}

function sortLowToHigh(arr: string[]): string[] {
  return [...arr].sort((a, b) => {
    const ai = parseInt(a, 10);
    const bi = parseInt(b, 10);
    if (!isNaN(ai) && !isNaN(bi)) return ai - bi;
    return a.localeCompare(b);
  });
}

"use client";

import { cn } from "@/lib/utils";

type Props = {
  value: boolean | null;
  onChange: (v: boolean) => void;
};

export function YesNoToggle({ value, onChange }: Props) {
  return (
    <div className="inline-flex overflow-hidden rounded-lg border border-input">
      <button
        type="button"
        onClick={() => onChange(true)}
        className={cn(
          "h-9 px-4 text-sm",
          value === true
            ? "bg-primary text-primary-foreground"
            : "bg-card text-foreground"
        )}
      >
        Ja
      </button>
      <button
        type="button"
        onClick={() => onChange(false)}
        className={cn(
          "h-9 px-4 text-sm border-l border-input",
          value === false
            ? "bg-primary text-primary-foreground"
            : "bg-card text-foreground"
        )}
      >
        Nej
      </button>
    </div>
  );
}

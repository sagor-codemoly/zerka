"use client";

import { cn } from "@/lib/utils";

type Props = {
  options: readonly string[];
  value: string[];
  onChange: (v: string[]) => void;
};

export function MultiSelectChips({ options, value, onChange }: Props) {
  const toggle = (opt: string) => {
    onChange(
      value.includes(opt) ? value.filter((x) => x !== opt) : [...value, opt]
    );
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => toggle(opt)}
          className={cn(
            "rounded-full border border-input px-3 py-1 text-xs",
            value.includes(opt)
              ? "bg-primary text-primary-foreground"
              : "bg-card text-foreground hover:bg-muted"
          )}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

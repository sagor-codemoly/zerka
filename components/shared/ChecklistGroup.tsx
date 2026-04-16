"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

export type ChecklistItem = { id: string; label: string };

type Props = {
  items: readonly ChecklistItem[];
  value: Record<string, boolean>;
  onChange: (next: Record<string, boolean>) => void;
  showCheckAll?: boolean;
};

export function ChecklistGroup({
  items,
  value,
  onChange,
  showCheckAll = true,
}: Props) {
  const allChecked = items.every((i) => value[i.id]);

  const toggleAll = () => {
    const next: Record<string, boolean> = {};
    for (const i of items) next[i.id] = !allChecked;
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {showCheckAll ? (
        <button
          type="button"
          onClick={toggleAll}
          className="text-xs font-medium text-primary"
        >
          {allChecked ? "Avmarkera alla" : "Markera alla"}
        </button>
      ) : null}
      <div className="overflow-hidden rounded-xl bg-ios-cellBg">
        {items.map((item, idx) => (
          <label
            key={item.id}
            className={`flex cursor-pointer items-start gap-3 px-4 py-3 ${
              idx > 0 ? "border-t border-ios-separator" : ""
            }`}
          >
            <Checkbox
              className="mt-0.5"
              checked={!!value[item.id]}
              onCheckedChange={(v) =>
                onChange({ ...value, [item.id]: v === true })
              }
            />
            <Label className="flex-1 cursor-pointer font-normal leading-snug">
              {item.label}
            </Label>
          </label>
        ))}
      </div>
    </div>
  );
}

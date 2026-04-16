"use client";

import * as React from "react";
import { listMyDevices, type DeviceDTO } from "@/lib/actions/devices";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Props = {
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
};

export function MachinePicker({ value, onChange, disabled }: Props) {
  const [devices, setDevices] = React.useState<DeviceDTO[] | null>(null);

  React.useEffect(() => {
    listMyDevices().then((d) => setDevices(d));
  }, []);

  if (!devices) {
    return (
      <Select disabled value="">
        <SelectTrigger>
          <SelectValue placeholder="Laddar …" />
        </SelectTrigger>
        <SelectContent />
      </Select>
    );
  }

  const active = devices.filter((d) => d.status !== "decommissioned");

  if (active.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-2 text-xs text-ios-secondaryLabel">
        Inga registrerade maskiner. Lägg till en i <span className="font-medium">Dina maskiner</span>.
      </div>
    );
  }

  return (
    <Select
      value={value}
      onValueChange={(v) => onChange(v === "__none__" ? "" : v)}
      disabled={disabled}
    >
      <SelectTrigger>
        <SelectValue placeholder="Välj maskin (valfritt)" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__none__">— ingen —</SelectItem>
        {active.map((d) => {
          const label =
            [d.identity.manufacturer, d.identity.model].filter(Boolean).join(" ") ||
            "Maskin";
          const sn = d.identity.serial ? ` · SN ${d.identity.serial}` : "";
          return (
            <SelectItem key={d.id} value={d.id}>
              {label}
              {sn}
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}

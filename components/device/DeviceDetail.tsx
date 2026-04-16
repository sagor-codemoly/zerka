"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  addDeviceAction,
  addDeviceDeviation,
  deleteDevice,
  removeDeviceAction,
  removeDeviceDeviation,
  setDeviceStatus,
  type DeviceDTO,
} from "@/lib/actions/devices";
import {
  ACTION_TYPES,
  DEVIATION_STATUSES,
  DEVICE_STATUSES,
  type DeviationStatus,
} from "@/lib/constants/device";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trash2 } from "lucide-react";

type Props = {
  device: DeviceDTO;
};

export function DeviceDetail({ device }: Props) {
  const router = useRouter();

  const statusLabel = DEVICE_STATUSES.find((s) => s.value === device.status)?.label ?? device.status;

  const remove = async () => {
    if (!confirm("Ta bort maskin? Alla underhålls- och avvikelsehistorik raderas.")) return;
    await deleteDevice(device.id);
    router.push("/devices");
  };

  const changeStatus = async (status: typeof device.status) => {
    await setDeviceStatus(device.id, status);
    router.refresh();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ios-label">
            {device.identity.manufacturer || "—"} {device.identity.model || ""}
          </h1>
          <p className="text-sm text-ios-secondaryLabel">
            Serienr: {device.identity.serial || "—"} · Status: {statusLabel}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/devices/${device.id}/edit`}
            className="rounded-lg border border-input px-3 py-2 text-sm hover:bg-muted"
          >
            Redigera
          </Link>
          <Select
            value={device.status}
            onValueChange={(v) => changeStatus(v as typeof device.status)}
          >
            <SelectTrigger className="h-9 w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEVICE_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Section title="Identitet">
        <Row label="Tillverkare">{device.identity.manufacturer || "—"}</Row>
        <Row label="Modell">{device.identity.model || "—"}</Row>
        <Row label="Serienr">{device.identity.serial || "—"}</Row>
        <Row label="Utrustningstyp">{device.identity.equipmentType || "—"}</Row>
        <Row label="Strålkälla">{device.identity.radiationSourceType || "—"}</Row>
        <Row label="Våglängder">
          {device.identity.wavelengths.join(", ") || "—"}
        </Row>
      </Section>

      <Section title="Plats">
        <Row label="Klinik">{device.location.clinic || "—"}</Row>
        <Row label="Adress">{device.location.address || "—"}</Row>
        <Row label="Rum">{device.location.room || "—"}</Row>
      </Section>

      <Section title="Leverantör">
        <Row label="Namn">{device.supplier.name || "—"}</Row>
        <Row label="Leveransdatum">
          {device.supplier.deliveryDate
            ? device.supplier.deliveryDate.slice(0, 10)
            : "—"}
        </Row>
        <Row label="I drift sedan">
          {device.supplier.inServiceDate
            ? device.supplier.inServiceDate.slice(0, 10)
            : "—"}
        </Row>
      </Section>

      {device.certificates.length ? (
        <Section title="Certifikat">
          <div className="space-y-2">
            {device.certificates.map((c, idx) => (
              <a
                key={idx}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-lg border border-border px-3 py-2 hover:bg-muted"
              >
                <div className="text-sm font-medium">{c.name}</div>
                <div className="truncate text-xs text-primary">{c.url}</div>
              </a>
            ))}
          </div>
        </Section>
      ) : null}

      <ActionsPanel device={device} />
      <DeviationsPanel device={device} />

      <Button variant="destructive" onClick={remove} className="w-full">
        <Trash2 className="h-4 w-4" /> Ta bort maskin
      </Button>
    </div>
  );
}

function ActionsPanel({ device }: { device: DeviceDTO }) {
  const router = useRouter();
  const [showAdd, setShowAdd] = React.useState(false);
  const [date, setDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [actionType, setActionType] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const [pending, setPending] = React.useState(false);

  const submit = async () => {
    setPending(true);
    try {
      await addDeviceAction(device.id, { date, actionType, notes });
      setShowAdd(false);
      setActionType("");
      setNotes("");
      setDate(new Date().toISOString().slice(0, 10));
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Ta bort åtgärd?")) return;
    await removeDeviceAction(device.id, id);
    router.refresh();
  };

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="ios-section-header mb-0">Underhåll</h2>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="text-xs text-primary"
        >
          {showAdd ? "Stäng" : "+ Lägg till"}
        </button>
      </div>

      {showAdd ? (
        <div className="mb-3 space-y-3 rounded-xl bg-ios-cellBg p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Datum</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Typ</Label>
              <Select value={actionType} onValueChange={setActionType}>
                <SelectTrigger>
                  <SelectValue placeholder="Välj" />
                </SelectTrigger>
                <SelectContent>
                  {ACTION_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Anteckningar</Label>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={submit}
              disabled={pending || !actionType.trim()}
              className="flex-1"
            >
              Spara
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowAdd(false)}
            >
              Avbryt
            </Button>
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl bg-ios-cellBg">
        {device.actions.length === 0 ? (
          <div className="ios-cell text-ios-secondaryLabel">
            Ingen underhållshistorik.
          </div>
        ) : (
          device.actions.map((a, idx) => (
            <div
              key={a.id}
              className={`flex items-start gap-3 px-4 py-3 ${
                idx > 0 ? "border-t border-ios-separator" : ""
              }`}
            >
              <div className="flex-1">
                <div className="text-sm font-medium">
                  {a.actionType || "—"}{" "}
                  <span className="text-ios-secondaryLabel">· {a.date.slice(0, 10)}</span>
                </div>
                {a.notes ? (
                  <div className="mt-1 whitespace-pre-wrap text-sm text-ios-secondaryLabel">
                    {a.notes}
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => remove(a.id)}
                className="text-ios-destructive"
                aria-label="Ta bort"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function DeviationsPanel({ device }: { device: DeviceDTO }) {
  const router = useRouter();
  const [showAdd, setShowAdd] = React.useState(false);
  const [date, setDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = React.useState("");
  const [status, setStatus] = React.useState<DeviationStatus>("open");
  const [pending, setPending] = React.useState(false);

  const submit = async () => {
    if (!description.trim()) return;
    setPending(true);
    try {
      await addDeviceDeviation(device.id, { date, description, status });
      setShowAdd(false);
      setDescription("");
      setDate(new Date().toISOString().slice(0, 10));
      setStatus("open");
      router.refresh();
    } finally {
      setPending(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Ta bort avvikelse?")) return;
    await removeDeviceDeviation(device.id, id);
    router.refresh();
  };

  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="ios-section-header mb-0">Avvikelser</h2>
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="text-xs text-primary"
        >
          {showAdd ? "Stäng" : "+ Lägg till"}
        </button>
      </div>

      {showAdd ? (
        <div className="mb-3 space-y-3 rounded-xl bg-ios-cellBg p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Datum</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Status</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as DeviationStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DEVIATION_STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Beskrivning</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={submit}
              disabled={pending || !description.trim()}
              className="flex-1"
            >
              Spara
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowAdd(false)}
            >
              Avbryt
            </Button>
          </div>
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl bg-ios-cellBg">
        {device.deviations.length === 0 ? (
          <div className="ios-cell text-ios-secondaryLabel">Inga avvikelser.</div>
        ) : (
          device.deviations.map((d, idx) => {
            const label =
              DEVIATION_STATUSES.find((x) => x.value === d.status)?.label ?? d.status;
            return (
              <div
                key={d.id}
                className={`flex items-start gap-3 px-4 py-3 ${
                  idx > 0 ? "border-t border-ios-separator" : ""
                }`}
              >
                <div className="flex-1">
                  <div className="text-sm font-medium">
                    {d.date.slice(0, 10)}{" "}
                    <span className="text-ios-secondaryLabel">· {label}</span>
                  </div>
                  <div className="mt-1 whitespace-pre-wrap text-sm text-ios-secondaryLabel">
                    {d.description}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => remove(d.id)}
                  className="text-ios-destructive"
                  aria-label="Ta bort"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="ios-section-header">{title}</h2>
      <div className="space-y-2 rounded-xl bg-ios-cellBg p-4">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-b border-ios-separator pb-2 last:border-0">
      <span className="text-sm text-ios-secondaryLabel">{label}</span>
      <span className="text-right text-sm text-ios-label">{children}</span>
    </div>
  );
}

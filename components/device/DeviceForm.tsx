"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { createDevice, updateDevice, type DeviceInput, type DeviceDTO } from "@/lib/actions/devices";
import {
  EQUIPMENT_TYPES,
  RADIATION_SOURCE_TYPES,
  DEVICE_STATUSES,
  INTENDED_TREATMENTS,
} from "@/lib/constants/device";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { WavelengthMultiSelect } from "@/components/shared/WavelengthMultiSelect";
import { MultiSelectChips } from "@/components/shared/MultiSelectChips";

type Props = {
  initial?: DeviceDTO;
};

export function DeviceForm({ initial }: Props) {
  const router = useRouter();
  const [form, setForm] = React.useState<DeviceInput>(() => ({
    identity: {
      manufacturer: initial?.identity.manufacturer ?? "",
      model: initial?.identity.model ?? "",
      serial: initial?.identity.serial ?? "",
      equipmentType: initial?.identity.equipmentType ?? "",
      radiationSourceType: initial?.identity.radiationSourceType ?? "",
      wavelengths: initial?.identity.wavelengths ?? [],
    },
    location: {
      clinic: initial?.location.clinic ?? "",
      address: initial?.location.address ?? "",
      room: initial?.location.room ?? "",
    },
    supplier: {
      name: initial?.supplier.name ?? "",
      deliveryDate: initial?.supplier.deliveryDate?.slice(0, 10) ?? "",
      inServiceDate: initial?.supplier.inServiceDate?.slice(0, 10) ?? "",
    },
    intendedTreatments: initial?.intendedTreatments ?? [],
    handpiecesCount: initial?.handpiecesCount ?? null,
    status: initial?.status ?? "active",
    certificates: initial?.certificates ?? [],
  }));
  const [saving, setSaving] = React.useState(false);
  const [newCertName, setNewCertName] = React.useState("");
  const [newCertUrl, setNewCertUrl] = React.useState("");

  const addCert = () => {
    const name = newCertName.trim();
    const url = newCertUrl.trim();
    if (!name || !url) return;
    setForm((f) => ({ ...f, certificates: [...f.certificates, { name, url }] }));
    setNewCertName("");
    setNewCertUrl("");
  };

  const removeCert = (idx: number) => {
    setForm((f) => ({
      ...f,
      certificates: f.certificates.filter((_, i) => i !== idx),
    }));
  };

  const save = async () => {
    setSaving(true);
    try {
      if (initial) {
        await updateDevice(initial.id, form);
        router.push(`/devices/${initial.id}`);
      } else {
        const { id } = await createDevice(form);
        router.push(`/devices/${id}`);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="space-y-5"
    >
      <Section title="Identitet">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <F label="Tillverkare">
            <Input
              value={form.identity.manufacturer}
              onChange={(e) =>
                setForm({
                  ...form,
                  identity: { ...form.identity, manufacturer: e.target.value },
                })
              }
            />
          </F>
          <F label="Modell">
            <Input
              value={form.identity.model}
              onChange={(e) =>
                setForm({
                  ...form,
                  identity: { ...form.identity, model: e.target.value },
                })
              }
            />
          </F>
        </div>
        <F label="Serienummer">
          <Input
            value={form.identity.serial}
            onChange={(e) =>
              setForm({
                ...form,
                identity: { ...form.identity, serial: e.target.value },
              })
            }
          />
        </F>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <F label="Utrustningstyp">
            <Select
              value={form.identity.equipmentType}
              onValueChange={(v) =>
                setForm({
                  ...form,
                  identity: { ...form.identity, equipmentType: v },
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Välj typ" />
              </SelectTrigger>
              <SelectContent>
                {EQUIPMENT_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </F>
          <F label="Strålkälla">
            <Select
              value={form.identity.radiationSourceType}
              onValueChange={(v) =>
                setForm({
                  ...form,
                  identity: { ...form.identity, radiationSourceType: v },
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Välj strålkälla" />
              </SelectTrigger>
              <SelectContent>
                {RADIATION_SOURCE_TYPES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </F>
        </div>
        <F label="Våglängder">
          <WavelengthMultiSelect
            value={form.identity.wavelengths}
            onChange={(v) =>
              setForm({
                ...form,
                identity: { ...form.identity, wavelengths: v },
              })
            }
          />
        </F>
      </Section>

      <Section title="Plats">
        <F label="Klinik">
          <Input
            value={form.location.clinic}
            onChange={(e) =>
              setForm({
                ...form,
                location: { ...form.location, clinic: e.target.value },
              })
            }
          />
        </F>
        <F label="Adress">
          <Input
            value={form.location.address}
            onChange={(e) =>
              setForm({
                ...form,
                location: { ...form.location, address: e.target.value },
              })
            }
          />
        </F>
        <F label="Rum">
          <Input
            value={form.location.room}
            onChange={(e) =>
              setForm({
                ...form,
                location: { ...form.location, room: e.target.value },
              })
            }
          />
        </F>
      </Section>

      <Section title="Leverantör">
        <F label="Namn">
          <Input
            value={form.supplier.name}
            onChange={(e) =>
              setForm({
                ...form,
                supplier: { ...form.supplier, name: e.target.value },
              })
            }
          />
        </F>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <F label="Leveransdatum">
            <Input
              type="date"
              value={form.supplier.deliveryDate}
              onChange={(e) =>
                setForm({
                  ...form,
                  supplier: { ...form.supplier, deliveryDate: e.target.value },
                })
              }
            />
          </F>
          <F label="Idrifttagningsdatum">
            <Input
              type="date"
              value={form.supplier.inServiceDate}
              onChange={(e) =>
                setForm({
                  ...form,
                  supplier: { ...form.supplier, inServiceDate: e.target.value },
                })
              }
            />
          </F>
        </div>
      </Section>

      <Section title="Avsedda behandlingar">
        <MultiSelectChips
          options={INTENDED_TREATMENTS}
          value={form.intendedTreatments}
          onChange={(v) => setForm({ ...form, intendedTreatments: v })}
        />
      </Section>

      <Section title="Certifikat (CE, kalibrering, etc.)">
        <div className="space-y-2">
          {form.certificates.length === 0 ? (
            <p className="text-xs text-ios-secondaryLabel">
              Inga certifikat. Lägg till URL och namn nedan.
            </p>
          ) : (
            form.certificates.map((c, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium">{c.name}</div>
                  <a
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-xs text-primary"
                  >
                    {c.url}
                  </a>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => removeCert(idx)}
                >
                  Ta bort
                </Button>
              </div>
            ))
          )}
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Input
            placeholder="Namn (t.ex. CE-cert)"
            value={newCertName}
            onChange={(e) => setNewCertName(e.target.value)}
          />
          <Input
            placeholder="URL till dokument"
            value={newCertUrl}
            onChange={(e) => setNewCertUrl(e.target.value)}
          />
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={addCert}
          disabled={!newCertName.trim() || !newCertUrl.trim()}
        >
          + Lägg till certifikat
        </Button>
      </Section>

      <Section title="Övrigt">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <F label="Antal handstycken">
            <Input
              type="number"
              value={form.handpiecesCount ?? ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  handpiecesCount:
                    e.target.value === "" ? null : Number(e.target.value),
                })
              }
            />
          </F>
          <F label="Status">
            <Select
              value={form.status}
              onValueChange={(v) =>
                setForm({ ...form, status: v as DeviceInput["status"] })
              }
            >
              <SelectTrigger>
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
          </F>
        </div>
      </Section>

      <div className="flex gap-2">
        <Button type="submit" disabled={saving} className="flex-1">
          {saving ? "Sparar …" : "Spara"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.back()}
        >
          Avbryt
        </Button>
      </div>
    </form>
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
      <div className="space-y-3 rounded-xl bg-ios-cellBg p-4">{children}</div>
    </section>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

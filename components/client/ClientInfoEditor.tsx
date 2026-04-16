"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { updateClient, deleteClient, type ClientDTO } from "@/lib/actions/clients";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function ClientInfoEditor({ client }: { client: ClientDTO }) {
  const router = useRouter();
  const [editing, setEditing] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({
    firstName: client.firstName,
    lastName: client.lastName,
    dateOfBirth: client.dateOfBirth ? client.dateOfBirth.slice(0, 10) : "",
    phone: client.phone,
    email: client.email,
    skinType: client.skinType,
    allergies: client.allergies,
    medicalConditions: client.medicalConditions,
    medications: client.medications,
    notes: client.notes,
  });

  const patch = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((p) => ({ ...p, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      await updateClient(client.id, form);
      setEditing(false);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirm("Ta bort kund?")) return;
    await deleteClient(client.id);
  };

  if (!editing) {
    return (
      <div className="space-y-3 rounded-xl bg-ios-cellBg p-4">
        <InfoRow label="Namn">
          {client.firstName} {client.lastName}
        </InfoRow>
        <InfoRow label="Födelsedatum">
          {client.dateOfBirth ? client.dateOfBirth.slice(0, 10) : "—"}
        </InfoRow>
        <InfoRow label="Telefon">{client.phone || "—"}</InfoRow>
        <InfoRow label="E-post">{client.email || "—"}</InfoRow>
        <InfoRow label="Hudtyp">{client.skinType || "—"}</InfoRow>
        <InfoRow label="Allergier">{client.allergies || "—"}</InfoRow>
        <InfoRow label="Sjukdomar">{client.medicalConditions || "—"}</InfoRow>
        <InfoRow label="Medicinering">{client.medications || "—"}</InfoRow>
        <InfoRow label="Anteckningar">{client.notes || "—"}</InfoRow>
        <div className="flex gap-2 pt-2">
          <Button onClick={() => setEditing(true)} variant="outline" className="flex-1">
            Redigera
          </Button>
          <Button onClick={remove} variant="destructive">
            Ta bort
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-xl bg-ios-cellBg p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField label="Förnamn">
          <Input
            value={form.firstName}
            onChange={(e) => patch("firstName", e.target.value)}
          />
        </FormField>
        <FormField label="Efternamn">
          <Input
            value={form.lastName}
            onChange={(e) => patch("lastName", e.target.value)}
          />
        </FormField>
      </div>
      <FormField label="Födelsedatum">
        <Input
          type="date"
          value={form.dateOfBirth}
          onChange={(e) => patch("dateOfBirth", e.target.value)}
        />
      </FormField>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField label="Telefon">
          <Input value={form.phone} onChange={(e) => patch("phone", e.target.value)} />
        </FormField>
        <FormField label="E-post">
          <Input
            type="email"
            value={form.email}
            onChange={(e) => patch("email", e.target.value)}
          />
        </FormField>
      </div>
      <FormField label="Hudtyp">
        <Input value={form.skinType} onChange={(e) => patch("skinType", e.target.value)} />
      </FormField>
      <FormField label="Allergier">
        <Textarea
          value={form.allergies}
          onChange={(e) => patch("allergies", e.target.value)}
        />
      </FormField>
      <FormField label="Sjukdomar">
        <Textarea
          value={form.medicalConditions}
          onChange={(e) => patch("medicalConditions", e.target.value)}
        />
      </FormField>
      <FormField label="Medicinering">
        <Textarea
          value={form.medications}
          onChange={(e) => patch("medications", e.target.value)}
        />
      </FormField>
      <FormField label="Anteckningar">
        <Textarea value={form.notes} onChange={(e) => patch("notes", e.target.value)} />
      </FormField>
      <div className="flex gap-2">
        <Button onClick={save} disabled={saving} className="flex-1">
          Spara
        </Button>
        <Button variant="ghost" onClick={() => setEditing(false)}>
          Avbryt
        </Button>
      </div>
    </div>
  );
}

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-b border-ios-separator pb-2 last:border-0">
      <span className="text-sm text-ios-secondaryLabel">{label}</span>
      <span className="text-right text-sm text-ios-label">{children}</span>
    </div>
  );
}

function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

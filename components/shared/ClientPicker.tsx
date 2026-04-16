"use client";

import * as React from "react";
import { useTransition } from "react";
import { listMyClients, createClientInline, type ClientDTO } from "@/lib/actions/clients";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Props = {
  selectedId: string;
  onSelect: (clientId: string) => void;
};

export function ClientPicker({ selectedId, onSelect }: Props) {
  const [search, setSearch] = React.useState("");
  const [clients, setClients] = React.useState<ClientDTO[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showNew, setShowNew] = React.useState(false);
  const [pending, startTransition] = useTransition();

  const [newFirst, setNewFirst] = React.useState("");
  const [newLast, setNewLast] = React.useState("");
  const [newDob, setNewDob] = React.useState("");
  const [newPhone, setNewPhone] = React.useState("");
  const [newEmail, setNewEmail] = React.useState("");

  const reload = React.useCallback((q: string) => {
    setLoading(true);
    listMyClients(q)
      .then((rows) => setClients(rows))
      .finally(() => setLoading(false));
  }, []);

  React.useEffect(() => {
    reload("");
  }, [reload]);

  React.useEffect(() => {
    const h = setTimeout(() => reload(search), 250);
    return () => clearTimeout(h);
  }, [search, reload]);

  const create = () => {
    if (!newFirst.trim() || !newLast.trim()) return;
    startTransition(async () => {
      const created = await createClientInline({
        firstName: newFirst,
        lastName: newLast,
        dateOfBirth: newDob || undefined,
        phone: newPhone || undefined,
        email: newEmail || undefined,
      });
      setShowNew(false);
      setNewFirst("");
      setNewLast("");
      setNewDob("");
      setNewPhone("");
      setNewEmail("");
      await reload("");
      onSelect(created.id);
    });
  };

  return (
    <div className="space-y-3">
      <Input
        placeholder="Sök kund (namn, telefon, e-post)"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="ios-group">
        {loading ? (
          <div className="ios-cell text-ios-secondaryLabel">Laddar …</div>
        ) : clients.length === 0 ? (
          <div className="ios-cell text-ios-secondaryLabel">Inga kunder hittades</div>
        ) : (
          clients.map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() => onSelect(c.id)}
              className={cn(
                "ios-cell ios-cell-button block w-full text-start",
                selectedId === c.id && "bg-primary/10"
              )}
            >
              <div className="flex-1">
                <div className="ios-cell-title">
                  {c.firstName} {c.lastName}
                </div>
                <div className="ios-cell-subtitle">
                  {c.phone || c.email || "—"}
                </div>
              </div>
            </button>
          ))
        )}
      </div>

      {!showNew ? (
        <Button variant="outline" type="button" onClick={() => setShowNew(true)} className="w-full">
          + Ny kund
        </Button>
      ) : (
        <div className="space-y-3 rounded-xl bg-ios-cellBg p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Förnamn" value={newFirst} onChange={setNewFirst} />
            <Field label="Efternamn" value={newLast} onChange={setNewLast} />
          </div>
          <Field label="Födelsedatum" type="date" value={newDob} onChange={setNewDob} />
          <Field label="Telefon" value={newPhone} onChange={setNewPhone} />
          <Field label="E-post" type="email" value={newEmail} onChange={setNewEmail} />
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={create}
              disabled={pending || !newFirst.trim() || !newLast.trim()}
              className="flex-1"
            >
              Skapa
            </Button>
            <Button type="button" variant="ghost" onClick={() => setShowNew(false)}>
              Avbryt
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  const id = React.useId();
  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

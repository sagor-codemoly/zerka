"use client";

import * as React from "react";
import { useTransition } from "react";
import {
  listMyStaff,
  addStaff,
  removeStaff,
  type StaffDTO,
} from "@/lib/actions/staff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus } from "lucide-react";

type Props = {
  initial: StaffDTO[];
};

export function StaffMembersSection({ initial }: Props) {
  const [staff, setStaff] = React.useState<StaffDTO[]>(initial);
  const [showNew, setShowNew] = React.useState(false);
  const [newFirst, setNewFirst] = React.useState("");
  const [newLast, setNewLast] = React.useState("");
  const [newTitle, setNewTitle] = React.useState("");
  const [pending, startTransition] = useTransition();

  const add = () => {
    if (!newFirst.trim() || !newLast.trim()) return;
    startTransition(async () => {
      const created = await addStaff({
        firstName: newFirst,
        lastName: newLast,
        title: newTitle,
      });
      setStaff((s) => [created, ...s]);
      setNewFirst("");
      setNewLast("");
      setNewTitle("");
      setShowNew(false);
    });
  };

  const remove = (id: string) => {
    startTransition(async () => {
      await removeStaff(id);
      setStaff((s) => s.filter((x) => x.id !== id));
    });
  };

  React.useEffect(() => {
    // refresh after mount (cheap, matches action revalidation)
    listMyStaff().then(setStaff);
  }, []);

  return (
    <section>
      <h2 className="ios-section-header">Personal</h2>
      <div className="overflow-hidden rounded-xl bg-ios-cellBg">
        {staff.length === 0 ? (
          <div className="ios-cell text-ios-secondaryLabel">
            Inga personal-medlemmar tillagda.
          </div>
        ) : (
          staff.map((s, idx) => (
            <div
              key={s.id}
              className={`ios-cell ${idx > 0 ? "" : ""}`}
            >
              <div className="flex-1">
                <div className="ios-cell-title">
                  {s.firstName} {s.lastName}
                </div>
                {s.title ? (
                  <div className="ios-cell-subtitle">{s.title}</div>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => remove(s.id)}
                className="text-ios-destructive"
                aria-label="Ta bort"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>

      {!showNew ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowNew(true)}
          className="mt-3 w-full"
        >
          <Plus className="h-4 w-4" /> Lägg till personal
        </Button>
      ) : (
        <div className="mt-3 space-y-3 rounded-xl bg-ios-cellBg p-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Förnamn" value={newFirst} onChange={setNewFirst} />
            <Field label="Efternamn" value={newLast} onChange={setNewLast} />
          </div>
          <Field label="Titel" value={newTitle} onChange={setNewTitle} />
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={add}
              disabled={pending || !newFirst.trim() || !newLast.trim()}
              className="flex-1"
            >
              Spara
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowNew(false)}
            >
              Avbryt
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const id = React.useId();
  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

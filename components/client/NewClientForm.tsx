"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient, type CreateClientState } from "@/lib/actions/clients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initial: CreateClientState = {};

export function NewClientForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(createClient, initial);

  useEffect(() => {
    if (state.createdId) {
      router.push(`/clients/${state.createdId}/info`);
    }
  }, [state.createdId, router]);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field name="firstName" label="Förnamn" required />
        <Field name="lastName" label="Efternamn" required />
      </div>
      <Field name="dateOfBirth" label="Födelsedatum" type="date" />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field name="phone" label="Telefon" />
        <Field name="email" label="E-post" type="email" />
      </div>
      <Field name="skinType" label="Hudtyp" />
      <AreaField name="allergies" label="Allergier" />
      <AreaField name="medicalConditions" label="Sjukdomar / tillstånd" />
      <AreaField name="medications" label="Medicinering" />
      <AreaField name="notes" label="Anteckningar" />

      {state.error ? (
        <p className="text-sm text-destructive">{state.error}</p>
      ) : null}

      <Button type="submit" disabled={pending} className="w-full">
        Spara
      </Button>
    </form>
  );
}

function Field({
  name,
  label,
  type = "text",
  required,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} type={type} required={required} />
    </div>
  );
}

function AreaField({ name, label }: { name: string; label: string }) {
  return (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Textarea id={name} name={name} />
    </div>
  );
}

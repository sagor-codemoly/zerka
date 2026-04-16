"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { updateMyProfile, type ProfileFormState } from "@/lib/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProfileValues = {
  firstName: string;
  lastName: string;
  companyName: string;
  orgNumber: string;
  phone: string;
  address: string;
  city: string;
  clinicName: string;
  managerName: string;
};

const initialState: ProfileFormState = {};

export function ProfileForm({ initial }: { initial: ProfileValues }) {
  const t = useTranslations();
  const [state, formAction, pending] = useActionState(updateMyProfile, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <Row>
        <Field name="firstName" defaultValue={initial.firstName} label={t("auth.register.firstName")} />
        <Field name="lastName" defaultValue={initial.lastName} label={t("auth.register.lastName")} />
      </Row>
      <Field name="companyName" defaultValue={initial.companyName} label={t("auth.register.companyName")} />
      <Field name="orgNumber" defaultValue={initial.orgNumber} label={t("auth.register.orgNumber")} />
      <Field name="phone" defaultValue={initial.phone} label={t("auth.register.phone")} />
      <Field name="address" defaultValue={initial.address} label="Adress" />
      <Field name="city" defaultValue={initial.city} label="Ort" />
      <Field name="clinicName" defaultValue={initial.clinicName} label="Klinik" />
      <Field name="managerName" defaultValue={initial.managerName} label="Ansvarig" />

      {state.error ? (
        <p className="text-sm text-destructive">
          {state.error === "orgNumberInvalid"
            ? t("auth.register.orgNumberInvalid")
            : state.error}
        </p>
      ) : null}
      {state.ok ? <p className="text-sm text-primary">✓</p> : null}

      <Button type="submit" disabled={pending} className="w-full">
        {t("common.save")}
      </Button>
    </form>
  );
}

function Row({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>;
}

function Field({
  name,
  label,
  defaultValue,
}: {
  name: string;
  label: string;
  defaultValue: string;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <Input id={name} name={name} defaultValue={defaultValue} />
    </div>
  );
}

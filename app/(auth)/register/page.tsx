"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { registerAction, type RegisterState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const initialState: RegisterState = {};

type FieldKey =
  | "firstName"
  | "lastName"
  | "companyName"
  | "orgNumber"
  | "email"
  | "phone"
  | "password"
  | "passwordConfirm"
  | "gdprConsent";

export default function RegisterPage() {
  const t = useTranslations("auth.register");
  const [state, formAction, pending] = useActionState(registerAction, initialState);
  const [consent, setConsent] = useState(false);
  const [readMore, setReadMore] = useState(false);

  const fieldError = (key: FieldKey): string | undefined => {
    const err = state.fieldErrors?.[key];
    if (!err) return undefined;
    // try translation keys, fall back to raw
    const known: Record<string, string> = {
      passwordMismatch: t("passwordMismatch"),
      orgNumberInvalid: t("orgNumberInvalid"),
      emailTaken: t("emailTaken"),
    };
    return known[err] ?? err;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-ios-label">{t("title")}</h1>

      <form action={formAction} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field id="firstName" name="firstName" label={t("firstName")} error={fieldError("firstName")} required />
          <Field id="lastName" name="lastName" label={t("lastName")} error={fieldError("lastName")} required />
        </div>

        <Field id="companyName" name="companyName" label={t("companyName")} error={fieldError("companyName")} required />
        <Field id="orgNumber" name="orgNumber" label={t("orgNumber")} error={fieldError("orgNumber")} placeholder="XXXXXX-XXXX" />
        <Field id="email" name="email" type="email" label={t("email")} error={fieldError("email")} required autoComplete="email" />
        <Field id="phone" name="phone" label={t("phone")} error={fieldError("phone")} autoComplete="tel" />
        <Field
          id="password"
          name="password"
          type="password"
          label={t("password")}
          error={fieldError("password")}
          required
          minLength={6}
          autoComplete="new-password"
        />
        <Field
          id="passwordConfirm"
          name="passwordConfirm"
          type="password"
          label={t("passwordConfirm")}
          error={fieldError("passwordConfirm")}
          required
          minLength={6}
          autoComplete="new-password"
        />

        <div className="rounded-lg border border-input bg-muted/30 p-3">
          <label className="flex cursor-pointer items-start gap-3">
            <Checkbox
              checked={consent}
              onCheckedChange={(v) => setConsent(v === true)}
              name="gdprConsent"
              value="on"
              required
              className="mt-0.5"
            />
            <span className="text-sm text-ios-label">{t("gdprLabel")}</span>
          </label>
          <button
            type="button"
            onClick={() => setReadMore((v) => !v)}
            className="mt-2 text-xs text-primary"
          >
            {t("gdprReadMore")}
          </button>
          {readMore ? (
            <p className="mt-2 text-xs text-ios-secondaryLabel">
              Zerka behandlar personuppgifter enligt GDPR Art 6.1a (samtycke) och Art 6.1f
              (berättigat intresse). Uppgifter raderas 30 dagar efter att kontot stängs.
            </p>
          ) : null}
        </div>

        <Button type="submit" disabled={!consent || pending} className="w-full">
          {t("submit")}
        </Button>
      </form>

      <p className="text-center text-sm text-ios-secondaryLabel">
        {t("haveAccount")}{" "}
        <Link href="/login" className="text-primary">
          {t("signInLink")}
        </Link>
      </p>
    </div>
  );
}

function Field({
  id,
  name,
  label,
  error,
  type = "text",
  required,
  minLength,
  placeholder,
  autoComplete,
}: {
  id: string;
  name: string;
  label: string;
  error?: string;
  type?: string;
  required?: boolean;
  minLength?: number;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        name={name}
        type={type}
        required={required}
        minLength={minLength}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

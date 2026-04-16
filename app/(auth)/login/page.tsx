"use client";

import { useActionState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { loginAction, type LoginState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: LoginState = {};

export default function LoginPage() {
  const t = useTranslations("auth.login");
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-ios-label">{t("title")}</h1>

      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">{t("email")}</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">{t("password")}</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={6}
          />
        </div>

        {state.error ? (
          <p className="text-sm text-destructive">{t(state.error as "invalidCredentials")}</p>
        ) : null}

        <Button type="submit" disabled={pending} className="w-full">
          {t("submit")}
        </Button>
      </form>

      <p className="text-center text-sm text-ios-secondaryLabel">
        {t("noAccount")}{" "}
        <Link href="/register" className="text-primary">
          {t("createAccount")}
        </Link>
      </p>
    </div>
  );
}

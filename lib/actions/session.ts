"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { signOut } from "@/lib/auth/full";
import { LOCALE_COOKIE, isLocale } from "@/lib/i18n/config";

export async function signOutAction() {
  await signOut({ redirect: false });
  redirect("/login");
}

export async function setLocaleAction(formData: FormData) {
  const raw = String(formData.get("locale") ?? "");
  if (!isLocale(raw)) return;
  const store = await cookies();
  store.set(LOCALE_COOKIE, raw, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    httpOnly: false,
    sameSite: "lax",
  });
}

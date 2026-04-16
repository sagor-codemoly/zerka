"use server";

import { z } from "zod";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { signIn } from "@/lib/auth/full";
import { connectMongo } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models/User";
import { Profile } from "@/lib/db/models/Profile";
import { GdprConsent } from "@/lib/db/models/GdprConsent";
import { normalizeOrgNumber } from "@/lib/validators/orgNumber";

const GDPR_CONSENT_VERSION = "1.0";
const GDPR_CONSENT_TEXT = `Zerka behandlar personuppgifter enligt GDPR Art 6.1a (samtycke) och Art 6.1f (berättigat intresse). Läs fullständiga villkor i integritetspolicyn.`;

const registerSchema = z
  .object({
    firstName: z.string().trim().min(1, "required"),
    lastName: z.string().trim().min(1, "required"),
    companyName: z.string().trim().min(1, "required"),
    orgNumber: z.string().optional().default(""),
    email: z.string().email(),
    phone: z.string().optional().default(""),
    password: z.string().min(6),
    passwordConfirm: z.string().min(6),
    gdprConsent: z.literal("on"),
  })
  .refine((v) => v.password === v.passwordConfirm, {
    path: ["passwordConfirm"],
    message: "passwordMismatch",
  })
  .refine(
    (v) => {
      if (!v.orgNumber) return true;
      return normalizeOrgNumber(v.orgNumber).length === 10;
    },
    { path: ["orgNumber"], message: "orgNumberInvalid" }
  );

export type RegisterState = {
  error?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof registerSchema>, string>>;
};

export async function registerAction(
  _prev: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const raw = Object.fromEntries(formData.entries()) as Record<string, string>;
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: RegisterState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof z.infer<typeof registerSchema>;
      fieldErrors[key] = issue.message;
    }
    return { fieldErrors };
  }

  const data = parsed.data;
  await connectMongo();

  const existing = await User.findOne({ email: data.email.toLowerCase() });
  if (existing) {
    return { fieldErrors: { email: "emailTaken" } };
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const user = await User.create({
    email: data.email.toLowerCase(),
    passwordHash,
    role: "user",
  });

  await Profile.create({
    userId: user._id,
    firstName: data.firstName,
    lastName: data.lastName,
    companyName: data.companyName,
    orgNumber: data.orgNumber ? normalizeOrgNumber(data.orgNumber) : "",
    phone: data.phone ?? "",
  });

  await GdprConsent.create({
    userId: user._id,
    consentVersion: GDPR_CONSENT_VERSION,
    consentText: GDPR_CONSENT_TEXT,
    consentedAt: new Date(),
  });

  try {
    await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });
  } catch {
    // auto-login fallback; user can log in manually
    redirect("/login");
  }

  redirect("/home");
}

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type LoginState = { error?: string };

export async function loginAction(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: "invalidCredentials" };

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch {
    return { error: "invalidCredentials" };
  }
  redirect("/home");
}

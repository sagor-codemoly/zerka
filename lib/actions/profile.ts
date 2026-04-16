"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth/requireRole";
import { connectMongo } from "@/lib/db/mongoose";
import { Profile } from "@/lib/db/models/Profile";
import { normalizeOrgNumber, isValidOrgNumber } from "@/lib/validators/orgNumber";

const profileSchema = z.object({
  firstName: z.string().trim(),
  lastName: z.string().trim(),
  companyName: z.string().trim(),
  orgNumber: z.string().trim(),
  phone: z.string().trim(),
  address: z.string().trim(),
  city: z.string().trim(),
  clinicName: z.string().trim(),
  managerName: z.string().trim(),
});

export async function getMyProfile() {
  const session = await requireSession();
  await connectMongo();
  const doc = await Profile.findOne({ userId: session.user.id }).lean();
  if (!doc) return null;
  return {
    firstName: doc.firstName ?? "",
    lastName: doc.lastName ?? "",
    companyName: doc.companyName ?? "",
    orgNumber: doc.orgNumber ?? "",
    phone: doc.phone ?? "",
    address: doc.address ?? "",
    city: doc.city ?? "",
    clinicName: doc.clinicName ?? "",
    managerName: doc.managerName ?? "",
  };
}

export type ProfileFormState = {
  ok?: boolean;
  error?: string;
};

export async function updateMyProfile(
  _prev: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const session = await requireSession();
  const parsed = profileSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) return { error: "invalid" };

  const data = parsed.data;
  if (data.orgNumber && !isValidOrgNumber(data.orgNumber)) {
    return { error: "orgNumberInvalid" };
  }

  await connectMongo();
  await Profile.updateOne(
    { userId: session.user.id },
    {
      $set: {
        ...data,
        orgNumber: data.orgNumber ? normalizeOrgNumber(data.orgNumber) : "",
      },
    },
    { upsert: true }
  );
  revalidatePath("/profile");
  revalidatePath("/home");
  return { ok: true };
}

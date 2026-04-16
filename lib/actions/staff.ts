"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { requireSession } from "@/lib/auth/requireRole";
import { connectMongo } from "@/lib/db/mongoose";
import { StaffMember } from "@/lib/db/models/StaffMember";

const staffSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  title: z.string().trim().default(""),
});

export type StaffDTO = {
  id: string;
  firstName: string;
  lastName: string;
  title: string;
};

export async function listMyStaff(): Promise<StaffDTO[]> {
  const session = await requireSession();
  await connectMongo();
  const docs = await StaffMember.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .lean();
  return docs.map((d) => ({
    id: String(d._id),
    firstName: d.firstName ?? "",
    lastName: d.lastName ?? "",
    title: d.title ?? "",
  }));
}

export async function addStaff(data: {
  firstName: string;
  lastName: string;
  title?: string;
}): Promise<StaffDTO> {
  const session = await requireSession();
  const parsed = staffSchema.safeParse(data);
  if (!parsed.success) throw new Error("invalid");
  await connectMongo();
  const doc = await StaffMember.create({
    userId: session.user.id,
    ...parsed.data,
  });
  revalidatePath("/profile");
  return {
    id: String(doc._id),
    firstName: doc.firstName ?? "",
    lastName: doc.lastName ?? "",
    title: doc.title ?? "",
  };
}

export async function removeStaff(id: string): Promise<void> {
  if (!Types.ObjectId.isValid(id)) return;
  const session = await requireSession();
  await connectMongo();
  await StaffMember.deleteOne({ _id: id, userId: session.user.id });
  revalidatePath("/profile");
}

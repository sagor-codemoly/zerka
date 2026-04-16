"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth/requireRole";
import { connectMongo } from "@/lib/db/mongoose";
import { Client } from "@/lib/db/models/Client";
import { Types } from "mongoose";

const clientSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  dateOfBirth: z.string().trim().optional().default(""),
  phone: z.string().trim().optional().default(""),
  email: z.string().trim().optional().default(""),
  skinType: z.string().trim().optional().default(""),
  allergies: z.string().trim().optional().default(""),
  medicalConditions: z.string().trim().optional().default(""),
  medications: z.string().trim().optional().default(""),
  notes: z.string().trim().optional().default(""),
});

export type ClientDTO = {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string | null;
  phone: string;
  email: string;
  skinType: string;
  allergies: string;
  medicalConditions: string;
  medications: string;
  notes: string;
  createdAt: string;
};

function toDTO(doc: {
  _id: Types.ObjectId;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: Date | null;
  phone?: string;
  email?: string;
  skinType?: string;
  allergies?: string;
  medicalConditions?: string;
  medications?: string;
  notes?: string;
  createdAt?: Date;
}): ClientDTO {
  return {
    id: String(doc._id),
    firstName: doc.firstName ?? "",
    lastName: doc.lastName ?? "",
    dateOfBirth: doc.dateOfBirth ? doc.dateOfBirth.toISOString() : null,
    phone: doc.phone ?? "",
    email: doc.email ?? "",
    skinType: doc.skinType ?? "",
    allergies: doc.allergies ?? "",
    medicalConditions: doc.medicalConditions ?? "",
    medications: doc.medications ?? "",
    notes: doc.notes ?? "",
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : new Date().toISOString(),
  };
}

export async function listMyClients(search = ""): Promise<ClientDTO[]> {
  const session = await requireSession();
  await connectMongo();

  const query: Record<string, unknown> = { userId: session.user.id };
  const s = search.trim();
  if (s) {
    const rx = new RegExp(escapeRegex(s), "i");
    query.$or = [
      { firstName: rx },
      { lastName: rx },
      { phone: rx },
      { email: rx },
    ];
  }

  const docs = await Client.find(query).sort({ createdAt: -1 }).lean();
  return docs.map(toDTO);
}

export async function getMyClient(id: string): Promise<ClientDTO | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  const session = await requireSession();
  await connectMongo();
  const doc = await Client.findOne({ _id: id, userId: session.user.id }).lean();
  return doc ? toDTO(doc) : null;
}

export type CreateClientState = {
  error?: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof clientSchema>, string>>;
  createdId?: string;
};

export async function createClient(
  _prev: CreateClientState,
  formData: FormData
): Promise<CreateClientState> {
  const session = await requireSession();
  const parsed = clientSchema.safeParse(Object.fromEntries(formData.entries()));
  if (!parsed.success) {
    const fieldErrors: CreateClientState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const k = issue.path[0] as keyof z.infer<typeof clientSchema>;
      fieldErrors[k] = issue.message;
    }
    return { fieldErrors };
  }

  await connectMongo();
  const doc = await Client.create({
    ...parsed.data,
    userId: session.user.id,
    dateOfBirth: parsed.data.dateOfBirth ? new Date(parsed.data.dateOfBirth) : null,
  });

  revalidatePath("/clients");
  return { createdId: String(doc._id) };
}

/**
 * Create a client "inline" (from the Treatment Wizard Step 1) and return its DTO.
 */
export async function createClientInline(data: {
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  phone?: string;
  email?: string;
}): Promise<ClientDTO> {
  const session = await requireSession();
  await connectMongo();
  const doc = await Client.create({
    userId: session.user.id,
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
    phone: data.phone?.trim() ?? "",
    email: data.email?.trim() ?? "",
  });
  revalidatePath("/clients");
  return toDTO(doc);
}

export async function updateClient(
  id: string,
  data: Partial<z.infer<typeof clientSchema>>
): Promise<void> {
  if (!Types.ObjectId.isValid(id)) throw new Error("invalid id");
  const session = await requireSession();
  await connectMongo();
  await Client.updateOne(
    { _id: id, userId: session.user.id },
    {
      $set: {
        ...data,
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
      },
    }
  );
  revalidatePath(`/clients/${id}/info`);
}

export async function deleteClient(id: string): Promise<void> {
  if (!Types.ObjectId.isValid(id)) throw new Error("invalid id");
  const session = await requireSession();
  await connectMongo();
  await Client.deleteOne({ _id: id, userId: session.user.id });
  revalidatePath("/clients");
  redirect("/clients");
}

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

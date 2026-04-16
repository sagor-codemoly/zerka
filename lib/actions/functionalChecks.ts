"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { requireSession } from "@/lib/auth/requireRole";
import { connectMongo } from "@/lib/db/mongoose";
import { FunctionalCheck } from "@/lib/db/models/FunctionalCheck";
import type {
  FunctionalCheckOverallResult,
  FunctionalCheckReason,
} from "@/lib/constants/inspection";

export type FunctionalCheckDraft = {
  machineName: string;
  serialNumber: string;
  reason: FunctionalCheckReason;
  serviceProtocolUploaded: boolean;
  checkData: Record<string, boolean>;
  overallResult: FunctionalCheckOverallResult | "";
  deviationNotes: string;
  actionTaken: string;
};

export type FunctionalCheckDTO = FunctionalCheckDraft & {
  id: string;
  createdAt: string;
};

type LeanFC = {
  _id: Types.ObjectId;
  machineName: string;
  serialNumber?: string;
  reason?: FunctionalCheckReason;
  serviceProtocolUploaded?: boolean;
  checkData?: Map<string, boolean> | Record<string, boolean>;
  overallResult?: string;
  deviationNotes?: string;
  actionTaken?: string;
  createdAt?: Date;
};

function mapToRecord(
  m: Map<string, boolean> | Record<string, boolean> | undefined
): Record<string, boolean> {
  if (!m) return {};
  if (m instanceof Map) return Object.fromEntries(m);
  return { ...m };
}

function toDTO(doc: LeanFC): FunctionalCheckDTO {
  return {
    id: String(doc._id),
    machineName: doc.machineName,
    serialNumber: doc.serialNumber ?? "",
    reason: (doc.reason ?? "periodic") as FunctionalCheckReason,
    serviceProtocolUploaded: !!doc.serviceProtocolUploaded,
    checkData: mapToRecord(doc.checkData),
    overallResult:
      (doc.overallResult ?? "") as FunctionalCheckOverallResult | "",
    deviationNotes: doc.deviationNotes ?? "",
    actionTaken: doc.actionTaken ?? "",
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : new Date().toISOString(),
  };
}

export async function listMyFunctionalChecks(): Promise<FunctionalCheckDTO[]> {
  const session = await requireSession();
  await connectMongo();
  const docs = await FunctionalCheck.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .lean();
  return docs.map(toDTO);
}

export async function getMyFunctionalCheck(
  id: string
): Promise<FunctionalCheckDTO | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  const session = await requireSession();
  await connectMongo();
  const doc = await FunctionalCheck.findOne({
    _id: id,
    userId: session.user.id,
  }).lean();
  return doc ? toDTO(doc) : null;
}

export async function createFunctionalCheck(
  draft: FunctionalCheckDraft
): Promise<{ id: string }> {
  const session = await requireSession();
  await connectMongo();
  const doc = await FunctionalCheck.create({
    userId: session.user.id,
    machineName: draft.machineName,
    serialNumber: draft.serialNumber,
    reason: draft.reason,
    serviceProtocolUploaded: draft.serviceProtocolUploaded,
    checkData: draft.checkData,
    overallResult: draft.overallResult,
    deviationNotes: draft.deviationNotes,
    actionTaken: draft.actionTaken,
  });
  revalidatePath("/inspections/functional");
  return { id: String(doc._id) };
}

export async function deleteFunctionalCheck(id: string): Promise<void> {
  if (!Types.ObjectId.isValid(id)) throw new Error("invalid id");
  const session = await requireSession();
  await connectMongo();
  await FunctionalCheck.deleteOne({ _id: id, userId: session.user.id });
  revalidatePath("/inspections/functional");
}

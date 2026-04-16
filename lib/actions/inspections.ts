"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { requireSession } from "@/lib/auth/requireRole";
import { connectMongo } from "@/lib/db/mongoose";
import { Inspection } from "@/lib/db/models/Inspection";

export type InspectionBasicInfo = {
  clinic: string;
  orgNumber: string;
  address: string;
  room: string;
  date: string;
  time: string;
  performedBy: string;
  inspectionType: string;
  equipmentType: string;
  radiationSourceType: string;
  wavelengths: string[];
  manufacturer: string;
  model: string;
  serial: string;
  supplier: string;
  deliveryDate: string;
  inServiceDate: string;
  intendedTreatments: string[];
  handpiecesCount: number | null;
  isUsed: boolean;
  recallChecked: boolean;
};

export type InspectionDraft = {
  basicInfo: InspectionBasicInfo;
  steps: {
    unpack: Record<string, boolean>;
    safety: Record<string, boolean>;
    functionality: Record<string, boolean>;
  };
  deliveryResult: "" | "approved" | "approved-with-remark" | "not-approved";
  functionResult: "" | "approved" | "approved-with-remark" | "not-approved";
  useDecision: "" | "may-use" | "may-use-after-action" | "must-not-use";
  finalNotes: string;
  isDraft: boolean;
};

export type InspectionDTO = InspectionDraft & {
  id: string;
  createdAt: string;
};

type LeanInspection = {
  _id: Types.ObjectId;
  basicInfo?: Partial<InspectionBasicInfo> | null;
  steps?:
    | {
        unpack?: Map<string, boolean> | Record<string, boolean> | null;
        safety?: Map<string, boolean> | Record<string, boolean> | null;
        functionality?:
          | Map<string, boolean>
          | Record<string, boolean>
          | null;
      }
    | null;
  deliveryResult?: string;
  functionResult?: string;
  useDecision?: string;
  finalNotes?: string;
  isDraft?: boolean;
  createdAt?: Date;
};

function mapToRecord(
  m: Map<string, boolean> | Record<string, boolean> | null | undefined
): Record<string, boolean> {
  if (!m) return {};
  if (m instanceof Map) return Object.fromEntries(m);
  return { ...m };
}

function toDTO(doc: LeanInspection): InspectionDTO {
  const bi = doc.basicInfo ?? {};
  return {
    id: String(doc._id),
    basicInfo: {
      clinic: bi.clinic ?? "",
      orgNumber: bi.orgNumber ?? "",
      address: bi.address ?? "",
      room: bi.room ?? "",
      date: bi.date ?? "",
      time: bi.time ?? "",
      performedBy: bi.performedBy ?? "",
      inspectionType: bi.inspectionType ?? "delivery",
      equipmentType: bi.equipmentType ?? "",
      radiationSourceType: bi.radiationSourceType ?? "",
      wavelengths: bi.wavelengths ?? [],
      manufacturer: bi.manufacturer ?? "",
      model: bi.model ?? "",
      serial: bi.serial ?? "",
      supplier: bi.supplier ?? "",
      deliveryDate: bi.deliveryDate ?? "",
      inServiceDate: bi.inServiceDate ?? "",
      intendedTreatments: bi.intendedTreatments ?? [],
      handpiecesCount: bi.handpiecesCount ?? null,
      isUsed: !!bi.isUsed,
      recallChecked: !!bi.recallChecked,
    },
    steps: {
      unpack: mapToRecord(doc.steps?.unpack),
      safety: mapToRecord(doc.steps?.safety),
      functionality: mapToRecord(doc.steps?.functionality),
    },
    deliveryResult:
      (doc.deliveryResult ?? "") as InspectionDraft["deliveryResult"],
    functionResult:
      (doc.functionResult ?? "") as InspectionDraft["functionResult"],
    useDecision: (doc.useDecision ?? "") as InspectionDraft["useDecision"],
    finalNotes: doc.finalNotes ?? "",
    isDraft: !!doc.isDraft,
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : new Date().toISOString(),
  };
}

export async function listMyInspections(): Promise<InspectionDTO[]> {
  const session = await requireSession();
  await connectMongo();
  const docs = await Inspection.find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .lean();
  return docs.map(toDTO);
}

export async function getMyInspection(id: string): Promise<InspectionDTO | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  const session = await requireSession();
  await connectMongo();
  const doc = await Inspection.findOne({ _id: id, userId: session.user.id }).lean();
  return doc ? toDTO(doc) : null;
}

export async function saveInspection(
  draft: InspectionDraft,
  existingId?: string
): Promise<{ id: string }> {
  const session = await requireSession();
  await connectMongo();
  if (existingId) {
    if (!Types.ObjectId.isValid(existingId)) throw new Error("invalid id");
    await Inspection.updateOne(
      { _id: existingId, userId: session.user.id },
      {
        $set: {
          basicInfo: draft.basicInfo,
          steps: draft.steps,
          deliveryResult: draft.deliveryResult,
          functionResult: draft.functionResult,
          useDecision: draft.useDecision,
          finalNotes: draft.finalNotes,
          isDraft: draft.isDraft,
        },
      }
    );
    revalidatePath("/inspections/delivery");
    revalidatePath(`/inspections/delivery/${existingId}`);
    return { id: existingId };
  }
  const doc = await Inspection.create({
    userId: session.user.id,
    basicInfo: draft.basicInfo,
    steps: draft.steps,
    deliveryResult: draft.deliveryResult,
    functionResult: draft.functionResult,
    useDecision: draft.useDecision,
    finalNotes: draft.finalNotes,
    isDraft: draft.isDraft,
  });
  revalidatePath("/inspections/delivery");
  return { id: String(doc._id) };
}

export async function deleteInspection(id: string): Promise<void> {
  if (!Types.ObjectId.isValid(id)) throw new Error("invalid id");
  const session = await requireSession();
  await connectMongo();
  await Inspection.deleteOne({ _id: id, userId: session.user.id });
  revalidatePath("/inspections/delivery");
}

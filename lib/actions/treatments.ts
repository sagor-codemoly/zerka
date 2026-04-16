"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { requireSession } from "@/lib/auth/requireRole";
import { connectMongo } from "@/lib/db/mongoose";
import { Client } from "@/lib/db/models/Client";
import { Treatment } from "@/lib/db/models/Treatment";
import { ConsentForm } from "@/lib/db/models/ConsentForm";

export type TreatmentDraft = {
  clientId: string;
  date: string; // ISO
  treatmentType: string;
  isConsultation: boolean;
  treatmentArea: string[];
  skinType: string;
  wavelengths: string[];
  settings: {
    practitionerName: string;
    machineId: string;
    treatmentOccasion: string;
    pulseCount: number | null;
    cooling: boolean;
    rows: { key: string; recommended: string; actual: string }[];
    pulseWidth: { value: number | null; unit: string };
  };
  photos: {
    before: { url: string; publicId: string; takenAt: string }[];
    after: { url: string; publicId: string; takenAt: string }[];
  };
  preAssessment: {
    contraindications: string[];
    medicationNotes: string;
    infoChecks: Record<string, boolean>;
    riskApproved: boolean;
    photoConsent: boolean;
  };
  aftercare: { items: boolean[]; notes: string };
  signature: string; // base64
  practitionerName: string;
  clinicName: string;
  clinicOrgNumber: string;
  clinicNotes: string;
};

export type TreatmentDTO = {
  id: string;
  clientId: string;
  date: string;
  treatmentType: string;
  isConsultation: boolean;
  treatmentArea: string[];
  skinType: string;
  wavelengths: string[];
  settings: TreatmentDraft["settings"];
  photos: TreatmentDraft["photos"];
  preAssessment: TreatmentDraft["preAssessment"];
  aftercare: TreatmentDraft["aftercare"];
  signature: string;
  practitionerName: string;
  clinicName: string;
  clinicOrgNumber: string;
  clinicNotes: string;
  createdAt: string;
};

export async function finalizeTreatment(
  draft: TreatmentDraft
): Promise<{ treatmentId: string }> {
  const session = await requireSession();
  if (!Types.ObjectId.isValid(draft.clientId)) {
    throw new Error("invalid clientId");
  }
  await connectMongo();

  // verify client belongs to user
  const owned = await Client.exists({
    _id: draft.clientId,
    userId: session.user.id,
  });
  if (!owned) throw new Error("client not found");

  const treatmentType = draft.isConsultation
    ? draft.treatmentType.startsWith("Konsultation: ")
      ? draft.treatmentType
      : `Konsultation: ${draft.treatmentType}`
    : draft.treatmentType;

  const treatment = await Treatment.create({
    userId: session.user.id,
    clientId: draft.clientId,
    date: new Date(draft.date),
    treatmentType,
    isConsultation: draft.isConsultation,
    treatmentArea: draft.treatmentArea,
    skinType: draft.skinType,
    wavelengths: draft.wavelengths,
    settings: draft.settings,
    photos: draft.photos,
    preAssessment: draft.preAssessment,
    aftercare: draft.aftercare,
    signature: draft.signature,
    practitionerName: draft.practitionerName,
    clinicName: draft.clinicName,
    clinicOrgNumber: draft.clinicOrgNumber,
    clinicNotes: draft.clinicNotes,
  });

  const consentText = draft.preAssessment.infoChecks ?? {};

  await ConsentForm.create({
    userId: session.user.id,
    clientId: draft.clientId,
    treatmentId: treatment._id,
    treatmentType,
    informedOfRisks: !!consentText["risks"],
    informedOfAlternatives: !!consentText["alternatives"],
    informedOfAftercare: !!consentText["aftercare"],
    informedOfResults: !!consentText["results"],
    informedOfSessions: !!consentText["sessions"],
    informedOfCost: !!consentText["cost"],
    photographyConsent: !!draft.preAssessment.photoConsent,
    riskAssessmentApproved: !!draft.preAssessment.riskApproved,
    clientSignature: draft.signature,
    practitionerName: draft.practitionerName,
    clinicName: draft.clinicName,
    clinicOrgNumber: draft.clinicOrgNumber,
    notes: draft.clinicNotes,
  });

  revalidatePath(`/clients/${draft.clientId}/treatments`);
  revalidatePath(`/clients/${draft.clientId}/consultations`);
  revalidatePath(`/clients/${draft.clientId}/log`);

  return { treatmentId: String(treatment._id) };
}

export async function listTreatmentsForClient(
  clientId: string,
  opts: { consultations: boolean } = { consultations: false }
): Promise<TreatmentDTO[]> {
  if (!Types.ObjectId.isValid(clientId)) return [];
  const session = await requireSession();
  await connectMongo();
  const docs = await Treatment.find({
    userId: session.user.id,
    clientId,
    isConsultation: opts.consultations,
  })
    .sort({ date: -1 })
    .lean();
  return docs.map(toDTO);
}

export async function getTreatment(id: string): Promise<TreatmentDTO | null> {
  if (!Types.ObjectId.isValid(id)) return null;
  const session = await requireSession();
  await connectMongo();
  const doc = await Treatment.findOne({ _id: id, userId: session.user.id }).lean();
  return doc ? toDTO(doc) : null;
}

export async function getLastTreatmentForClientAndType(
  clientId: string,
  treatmentType: string
): Promise<TreatmentDTO | null> {
  if (!Types.ObjectId.isValid(clientId)) return null;
  const session = await requireSession();
  await connectMongo();
  const doc = await Treatment.findOne({
    userId: session.user.id,
    clientId,
    treatmentType,
    isConsultation: false,
  })
    .sort({ date: -1 })
    .lean();
  return doc ? toDTO(doc) : null;
}

export async function deleteTreatment(id: string): Promise<void> {
  if (!Types.ObjectId.isValid(id)) throw new Error("invalid id");
  const session = await requireSession();
  await connectMongo();
  const doc = await Treatment.findOneAndDelete({
    _id: id,
    userId: session.user.id,
  }).lean();
  if (doc) {
    await ConsentForm.deleteMany({
      userId: session.user.id,
      treatmentId: id,
    });
    revalidatePath(`/clients/${doc.clientId}/treatments`);
    revalidatePath(`/clients/${doc.clientId}/consultations`);
    revalidatePath(`/clients/${doc.clientId}/log`);
  }
}

// Narrow lean-doc shape (Mongoose's `.lean()` returns a plain object).
type LeanTreatment = {
  _id: Types.ObjectId;
  clientId: Types.ObjectId;
  date: Date;
  treatmentType: string;
  isConsultation?: boolean;
  treatmentArea?: string[];
  skinType?: string;
  wavelengths?: string[];
  settings?: unknown;
  photos?: unknown;
  preAssessment?: unknown;
  aftercare?: unknown;
  signature?: string;
  practitionerName?: string;
  clinicName?: string;
  clinicOrgNumber?: string;
  clinicNotes?: string;
  createdAt?: Date;
};

function toDTO(doc: LeanTreatment): TreatmentDTO {
  const settings = (doc.settings ?? {}) as TreatmentDraft["settings"];
  const photos = (doc.photos ?? { before: [], after: [] }) as TreatmentDraft["photos"];
  const preAssessment = (doc.preAssessment ?? {
    contraindications: [],
    medicationNotes: "",
    infoChecks: {},
    riskApproved: false,
    photoConsent: false,
  }) as TreatmentDraft["preAssessment"];
  const aftercare = (doc.aftercare ?? { items: [], notes: "" }) as TreatmentDraft["aftercare"];

  // infoChecks may come back as a Map during serialization edge cases
  const normalizedInfoChecks =
    preAssessment.infoChecks && typeof preAssessment.infoChecks === "object"
      ? Object.fromEntries(
          Object.entries(
            preAssessment.infoChecks as Record<string, boolean>
          ).map(([k, v]) => [k, !!v])
        )
      : {};

  return {
    id: String(doc._id),
    clientId: String(doc.clientId),
    date: doc.date.toISOString(),
    treatmentType: doc.treatmentType,
    isConsultation: !!doc.isConsultation,
    treatmentArea: doc.treatmentArea ?? [],
    skinType: doc.skinType ?? "",
    wavelengths: doc.wavelengths ?? [],
    settings,
    photos,
    preAssessment: { ...preAssessment, infoChecks: normalizedInfoChecks },
    aftercare,
    signature: doc.signature ?? "",
    practitionerName: doc.practitionerName ?? "",
    clinicName: doc.clinicName ?? "",
    clinicOrgNumber: doc.clinicOrgNumber ?? "",
    clinicNotes: doc.clinicNotes ?? "",
    createdAt: doc.createdAt ? doc.createdAt.toISOString() : new Date().toISOString(),
  };
}

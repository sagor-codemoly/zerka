import type { UploadedPhoto } from "@/lib/cloudinary/browser";

export type TreatmentFormState = {
  clientId: string;
  date: string; // ISO date (yyyy-mm-dd)
  treatmentType: string;
  treatmentArea: string[];
  skinType: string; // Fitzpatrick I..VI

  contraindications: string[];
  medicationNotes: string;
  infoChecks: Record<string, boolean>;
  riskApproved: boolean;
  photoConsent: boolean;

  clinicName: string;
  clinicOrgNumber: string;
  clinicNotes: string;
  signature: string;

  practitionerName: string;
  treatmentOccasion: string;
  machineId: string;
  wavelengths: string[];
  pulseCount: number | null;
  cooling: boolean;
  rows: { key: string; recommended: string; actual: string }[];
  pulseWidth: { value: number | null; unit: string };

  photosBefore: UploadedPhoto[];
  photosAfter: UploadedPhoto[];

  aftercareItems: boolean[];
  aftercareNotes: string;
};

export function emptyTreatmentForm(): TreatmentFormState {
  const today = new Date();
  const iso = today.toISOString().slice(0, 10);
  return {
    clientId: "",
    date: iso,
    treatmentType: "",
    treatmentArea: [],
    skinType: "",
    contraindications: [],
    medicationNotes: "",
    infoChecks: {
      risks: false,
      alternatives: false,
      aftercare: false,
      results: false,
      sessions: false,
      cost: false,
    },
    riskApproved: false,
    photoConsent: false,
    clinicName: "",
    clinicOrgNumber: "",
    clinicNotes: "",
    signature: "",
    practitionerName: "",
    treatmentOccasion: "",
    machineId: "",
    wavelengths: [],
    pulseCount: null,
    cooling: false,
    rows: [
      { key: "fluence", recommended: "", actual: "" },
      { key: "pulseEnergy", recommended: "", actual: "" },
      { key: "spotSize", recommended: "", actual: "" },
      { key: "frequency", recommended: "", actual: "" },
    ],
    pulseWidth: { value: null, unit: "ms" },
    photosBefore: [],
    photosAfter: [],
    aftercareItems: new Array(9).fill(false),
    aftercareNotes: "",
  };
}

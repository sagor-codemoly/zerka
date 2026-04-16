import {
  Schema,
  Types,
  model,
  models,
  type Model,
  type InferSchemaType,
} from "mongoose";

const photoSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    takenAt: { type: Date, default: () => new Date() },
  },
  { _id: false }
);

const parameterRowSchema = new Schema(
  {
    key: { type: String, required: true }, // e.g. "fluence"
    recommended: { type: String, default: "" },
    actual: { type: String, default: "" },
  },
  { _id: false }
);

const treatmentSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    clientId: {
      type: Schema.Types.ObjectId,
      ref: "Client",
      required: true,
      index: true,
    },
    date: { type: Date, required: true },
    treatmentType: { type: String, required: true }, // "Konsultation: ..." prefix for consultations
    isConsultation: { type: Boolean, default: false, index: true },
    treatmentArea: { type: [String], default: [] },
    skinType: { type: String, default: "" },
    wavelengths: { type: [String], default: [] },
    settings: {
      practitionerName: { type: String, default: "" },
      machineId: { type: String, default: "" },
      treatmentOccasion: { type: String, default: "" },
      pulseCount: { type: Number, default: null },
      cooling: { type: Boolean, default: false },
      rows: { type: [parameterRowSchema], default: [] },
      pulseWidth: {
        value: { type: Number, default: null },
        unit: { type: String, default: "ms" }, // s | ms | µs | ns | ps
      },
    },
    photos: {
      before: { type: [photoSchema], default: [] },
      after: { type: [photoSchema], default: [] },
    },
    preAssessment: {
      contraindications: { type: [String], default: [] },
      medicationNotes: { type: String, default: "" },
      infoChecks: { type: Map, of: Boolean, default: {} },
      riskApproved: { type: Boolean, default: false },
      photoConsent: { type: Boolean, default: false },
    },
    aftercare: {
      items: { type: [Boolean], default: [] },
      notes: { type: String, default: "" },
    },
    signature: { type: String, default: "" }, // base64 dataURL
    practitionerName: { type: String, default: "" },
    clinicName: { type: String, default: "" },
    clinicOrgNumber: { type: String, default: "" },
    clinicNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

treatmentSchema.index({ userId: 1, clientId: 1, createdAt: -1 });

export type TreatmentDoc = InferSchemaType<typeof treatmentSchema> & {
  _id: Types.ObjectId;
};

export const Treatment: Model<TreatmentDoc> =
  (models.Treatment as Model<TreatmentDoc>) ??
  model<TreatmentDoc>("Treatment", treatmentSchema);

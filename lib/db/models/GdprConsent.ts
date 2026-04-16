import { Schema, Types, model, models, type Model, type InferSchemaType } from "mongoose";

const gdprConsentSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    consentVersion: { type: String, required: true, default: "1.0" },
    consentText: { type: String, required: true },
    consentedAt: { type: Date, required: true, default: () => new Date() },
  },
  { timestamps: true }
);

export type GdprConsentDoc = InferSchemaType<typeof gdprConsentSchema> & {
  _id: Types.ObjectId;
};

export const GdprConsent: Model<GdprConsentDoc> =
  (models.GdprConsent as Model<GdprConsentDoc>) ??
  model<GdprConsentDoc>("GdprConsent", gdprConsentSchema);

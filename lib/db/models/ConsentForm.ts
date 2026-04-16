import { Schema, Types, model, models, type Model, type InferSchemaType } from "mongoose";

const consentFormSchema = new Schema(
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
    treatmentId: {
      type: Schema.Types.ObjectId,
      ref: "Treatment",
      default: null,
      index: true,
    },
    treatmentType: { type: String, default: "" },
    informedOfRisks: { type: Boolean, default: false },
    informedOfAlternatives: { type: Boolean, default: false },
    informedOfAftercare: { type: Boolean, default: false },
    informedOfResults: { type: Boolean, default: false },
    informedOfSessions: { type: Boolean, default: false },
    informedOfCost: { type: Boolean, default: false },
    photographyConsent: { type: Boolean, default: false },
    riskAssessmentApproved: { type: Boolean, default: false },
    clientSignature: { type: String, default: "" },
    practitionerName: { type: String, default: "" },
    clinicName: { type: String, default: "" },
    clinicOrgNumber: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export type ConsentFormDoc = InferSchemaType<typeof consentFormSchema> & {
  _id: Types.ObjectId;
};

export const ConsentForm: Model<ConsentFormDoc> =
  (models.ConsentForm as Model<ConsentFormDoc>) ??
  model<ConsentFormDoc>("ConsentForm", consentFormSchema);

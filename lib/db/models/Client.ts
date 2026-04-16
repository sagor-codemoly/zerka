import { Schema, Types, model, models, type Model, type InferSchemaType } from "mongoose";

const clientSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    dateOfBirth: { type: Date, default: null },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    skinType: { type: String, default: "" },
    allergies: { type: String, default: "" },
    medicalConditions: { type: String, default: "" },
    medications: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

clientSchema.index({ userId: 1, createdAt: -1 });

export type ClientDoc = InferSchemaType<typeof clientSchema> & {
  _id: Types.ObjectId;
};

export const Client: Model<ClientDoc> =
  (models.Client as Model<ClientDoc>) ?? model<ClientDoc>("Client", clientSchema);

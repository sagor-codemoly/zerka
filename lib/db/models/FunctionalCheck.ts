import {
  Schema,
  Types,
  model,
  models,
  type Model,
  type InferSchemaType,
} from "mongoose";

const functionalCheckSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    machineName: { type: String, required: true },
    serialNumber: { type: String, default: "" },
    reason: {
      type: String,
      enum: ["periodic", "repair", "incident", "other"],
      default: "periodic",
    },
    serviceProtocolUploaded: { type: Boolean, default: false },
    checkData: { type: Map, of: Boolean, default: {} },
    overallResult: {
      type: String,
      enum: ["approved", "not-approved", ""],
      default: "",
    },
    deviationNotes: { type: String, default: "" },
    actionTaken: { type: String, default: "" },
  },
  { timestamps: true }
);

functionalCheckSchema.index({ userId: 1, createdAt: -1 });

export type FunctionalCheckDoc = InferSchemaType<typeof functionalCheckSchema> & {
  _id: Types.ObjectId;
};

export const FunctionalCheck: Model<FunctionalCheckDoc> =
  (models.FunctionalCheck as Model<FunctionalCheckDoc>) ??
  model<FunctionalCheckDoc>("FunctionalCheck", functionalCheckSchema);

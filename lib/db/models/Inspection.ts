import {
  Schema,
  Types,
  model,
  models,
  type Model,
  type InferSchemaType,
} from "mongoose";

const inspectionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    basicInfo: {
      clinic: { type: String, default: "" },
      orgNumber: { type: String, default: "" },
      address: { type: String, default: "" },
      room: { type: String, default: "" },
      date: { type: String, default: "" }, // ISO yyyy-mm-dd
      time: { type: String, default: "" },
      performedBy: { type: String, default: "" },
      inspectionType: { type: String, default: "delivery" }, // delivery|functional|combined
      equipmentType: { type: String, default: "" },
      radiationSourceType: { type: String, default: "" },
      wavelengths: { type: [String], default: [] },
      manufacturer: { type: String, default: "" },
      model: { type: String, default: "" },
      serial: { type: String, default: "" },
      supplier: { type: String, default: "" },
      deliveryDate: { type: String, default: "" },
      inServiceDate: { type: String, default: "" },
      intendedTreatments: { type: [String], default: [] },
      handpiecesCount: { type: Number, default: null },
      isUsed: { type: Boolean, default: false },
      recallChecked: { type: Boolean, default: false },
    },
    steps: {
      unpack: { type: Map, of: Boolean, default: {} },
      safety: { type: Map, of: Boolean, default: {} },
      functionality: { type: Map, of: Boolean, default: {} },
    },
    deliveryResult: {
      type: String,
      enum: ["approved", "approved-with-remark", "not-approved", ""],
      default: "",
    },
    functionResult: {
      type: String,
      enum: ["approved", "approved-with-remark", "not-approved", ""],
      default: "",
    },
    useDecision: {
      type: String,
      enum: ["may-use", "may-use-after-action", "must-not-use", ""],
      default: "",
    },
    finalNotes: { type: String, default: "" },
    isDraft: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

inspectionSchema.index({ userId: 1, createdAt: -1 });

export type InspectionDoc = InferSchemaType<typeof inspectionSchema> & {
  _id: Types.ObjectId;
};

export const Inspection: Model<InspectionDoc> =
  (models.Inspection as Model<InspectionDoc>) ??
  model<InspectionDoc>("Inspection", inspectionSchema);

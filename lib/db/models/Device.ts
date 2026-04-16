import {
  Schema,
  Types,
  model,
  models,
  type Model,
  type InferSchemaType,
} from "mongoose";

const actionSchema = new Schema(
  {
    date: { type: Date, required: true, default: () => new Date() },
    actionType: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { _id: true }
);

const deviationSchema = new Schema(
  {
    date: { type: Date, required: true, default: () => new Date() },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ["open", "investigating", "resolved"],
      default: "open",
    },
  },
  { _id: true }
);

const deviceSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    identity: {
      manufacturer: { type: String, default: "" },
      model: { type: String, default: "" },
      serial: { type: String, default: "" },
      equipmentType: { type: String, default: "" },
      radiationSourceType: { type: String, default: "" },
      wavelengths: { type: [String], default: [] },
    },
    location: {
      clinic: { type: String, default: "" },
      address: { type: String, default: "" },
      room: { type: String, default: "" },
    },
    supplier: {
      name: { type: String, default: "" },
      deliveryDate: { type: Date, default: null },
      inServiceDate: { type: Date, default: null },
    },
    intendedTreatments: { type: [String], default: [] },
    handpiecesCount: { type: Number, default: null },
    status: {
      type: String,
      enum: ["active", "inactive", "decommissioned"],
      default: "active",
    },
    certificates: {
      type: [
        new Schema(
          {
            name: { type: String, default: "" },
            url: { type: String, default: "" },
            publicId: { type: String, default: "" },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    actions: { type: [actionSchema], default: [] },
    deviations: { type: [deviationSchema], default: [] },
  },
  { timestamps: true }
);

deviceSchema.index({ userId: 1, createdAt: -1 });

export type DeviceDoc = InferSchemaType<typeof deviceSchema> & {
  _id: Types.ObjectId;
};

export const Device: Model<DeviceDoc> =
  (models.Device as Model<DeviceDoc>) ?? model<DeviceDoc>("Device", deviceSchema);

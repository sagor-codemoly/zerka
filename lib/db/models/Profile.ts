import { Schema, Types, model, models, type Model, type InferSchemaType } from "mongoose";

const profileSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    companyName: { type: String, default: "" },
    orgNumber: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    city: { type: String, default: "" },
    clinicName: { type: String, default: "" },
    managerName: { type: String, default: "" },
  },
  { timestamps: true }
);

profileSchema.index({
  firstName: "text",
  lastName: "text",
  companyName: "text",
  orgNumber: "text",
  phone: "text",
  address: "text",
  city: "text",
});

export type ProfileDoc = InferSchemaType<typeof profileSchema> & {
  _id: Types.ObjectId;
};

export const Profile: Model<ProfileDoc> =
  (models.Profile as Model<ProfileDoc>) ??
  model<ProfileDoc>("Profile", profileSchema);

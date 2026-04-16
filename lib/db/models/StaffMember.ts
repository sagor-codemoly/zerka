import { Schema, Types, model, models, type Model, type InferSchemaType } from "mongoose";

const staffMemberSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    title: { type: String, default: "" },
  },
  { timestamps: true }
);

staffMemberSchema.index({ userId: 1, createdAt: -1 });

export type StaffMemberDoc = InferSchemaType<typeof staffMemberSchema> & {
  _id: Types.ObjectId;
};

export const StaffMember: Model<StaffMemberDoc> =
  (models.StaffMember as Model<StaffMemberDoc>) ??
  model<StaffMemberDoc>("StaffMember", staffMemberSchema);

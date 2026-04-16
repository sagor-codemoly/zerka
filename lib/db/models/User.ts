import { Schema, model, models, type Model, type InferSchemaType } from "mongoose";
import { ROLES } from "@/types/role";

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    emailVerifiedAt: { type: Date, default: null },
    role: {
      type: String,
      enum: ROLES,
      default: "user",
      required: true,
    },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof userSchema> & { _id: string };

export const User: Model<UserDoc> =
  (models.User as Model<UserDoc>) ?? model<UserDoc>("User", userSchema);

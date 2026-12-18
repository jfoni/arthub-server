import mongoose, { Schema, type Document } from "mongoose";

export type AppRole = "user" | "artist" | "admin";
export type SubscriptionTier = "free" | "pro" | "premium";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash?: string;
  role: AppRole;
  provider: "credentials" | "google";
  subscriptionTier: SubscriptionTier;
  purchasesCount: number;
  wishlist: mongoose.Types.ObjectId[];
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String },
    role: { type: String, enum: ["user", "artist", "admin"], default: "user" },
    provider: { type: String, enum: ["credentials", "google"], default: "credentials" },
    subscriptionTier: { type: String, enum: ["free", "pro", "premium"], default: "free" },
    purchasesCount: { type: Number, default: 0 },
    wishlist: [{ type: Schema.Types.ObjectId, ref: "Artwork" }],
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

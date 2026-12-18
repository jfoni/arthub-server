import mongoose, { Schema, type Document } from "mongoose";

export interface ITransaction extends Document {
  type: "purchase" | "subscription";
  userId: mongoose.Types.ObjectId;
  artistId?: mongoose.Types.ObjectId;
  artworkId?: mongoose.Types.ObjectId;
  tier?: "pro" | "premium";
  amount: number;
  stripeSessionId?: string;
  status: "pending" | "paid" | "failed";
}

const TransactionSchema = new Schema<ITransaction>(
  {
    type: { type: String, enum: ["purchase", "subscription"], required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    artistId: { type: Schema.Types.ObjectId, ref: "User" },
    artworkId: { type: Schema.Types.ObjectId, ref: "Artwork" },
    tier: { type: String, enum: ["pro", "premium"] },
    amount: { type: Number, required: true },
    stripeSessionId: { type: String },
    status: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
  },
  { timestamps: true }
);

export const Transaction =
  mongoose.models.Transaction || mongoose.model<ITransaction>("Transaction", TransactionSchema);

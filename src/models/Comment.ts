import mongoose, { Schema, type Document } from "mongoose";

export interface IComment extends Document {
  artworkId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  comment: string;
}

const CommentSchema = new Schema<IComment>(
  {
    artworkId: { type: Schema.Types.ObjectId, ref: "Artwork", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    comment: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export const Comment = mongoose.models.Comment || mongoose.model<IComment>("Comment", CommentSchema);

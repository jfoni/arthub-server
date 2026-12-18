import mongoose, { Schema, type Document } from "mongoose";

export interface IArtwork extends Document {
  title: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  artistId: mongoose.Types.ObjectId;
  artistName: string;
  status: "available" | "sold";
  isFeatured: boolean;
}

const ArtworkSchema = new Schema<IArtwork>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    artistId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    artistName: { type: String, required: true, trim: true },
    status: { type: String, enum: ["available", "sold"], default: "available" },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Artwork = mongoose.models.Artwork || mongoose.model<IArtwork>("Artwork", ArtworkSchema);

import mongoose from "mongoose";
import dotenv from "dotenv";

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in server/.env");
  }
  if (mongoose.connection.readyState >= 1) {
    return;
  }
  await mongoose.connect(uri);
  console.log("MongoDB connected");
}

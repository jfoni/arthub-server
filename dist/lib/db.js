"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = connectDB;
const mongoose_1 = __importDefault(require("mongoose"));
async function connectDB() {
    const uri = process.env.MONGODB_URI;
    if (!uri)
        throw new Error("Missing MONGODB_URI");
    if (mongoose_1.default.connection.readyState >= 1)
        return;
    await mongoose_1.default.connect(uri);
    console.log("MongoDB connected");
}

import mongoose from "mongoose";
import { config } from "./config.js";

export async function connectDb(): Promise<void> {
  if (!config.MONGO_URI) throw new Error("MONGO_URI missing in env");
  await mongoose.connect(config.MONGO_URI);
  console.log("MongoDB connected");
}

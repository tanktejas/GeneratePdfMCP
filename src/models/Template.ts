import mongoose, { Document, Model } from "mongoose";

export interface ITemplate extends Document {
  templateName: string;
  userId: string;
  title: string;
  description?: string;
  html: string;
  css?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TemplateSchema = new mongoose.Schema<ITemplate>(
  {
    templateName: { type: String, required: true },
    userId: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String },
    html: { type: String, required: true },
    css: { type: String, default: "" },
  },
  { timestamps: true } // auto adds createdAt + updatedAt
);

export const Template: Model<ITemplate> =
  mongoose.models.Template ||
  mongoose.model<ITemplate>("usertemplates", TemplateSchema);

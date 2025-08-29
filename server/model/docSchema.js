import mongoose, { Schema } from "mongoose";

const docSchema = new Schema(
  {
    title: { type: String, required: true },
    content: { type: String, required: true },
    tags: { type: Array, default: [] },
    summary: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: "Users", required: true },
  },
  {
    timestamps: true,
  }
);

export const Docs = mongoose.model("Docs", docSchema);

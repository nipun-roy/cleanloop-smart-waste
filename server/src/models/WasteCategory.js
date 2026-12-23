import mongoose from "mongoose";

const wasteCategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: { type: String, default: "", trim: true },
    ratePerKg: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "kg", trim: true },
    acceptedItems: { type: [String], default: [] },
    imageUrl: { type: String, default: "", trim: true },
    imagePublicId: { type: String, default: "", trim: true },
    recyclingRate: { type: Number, default: 85, min: 0, max: 100 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const WasteCategory =
  mongoose.models.WasteCategory ||
  mongoose.model("WasteCategory", wasteCategorySchema);

import mongoose from "mongoose";

const serviceAreaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    scheduleDays: { type: String, default: "Mon, Wed, Fri", trim: true },
    city: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ServiceArea =
  mongoose.models.ServiceArea ||
  mongoose.model("ServiceArea", serviceAreaSchema);

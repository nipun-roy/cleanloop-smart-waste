import mongoose from "mongoose";

// Maps directly to Better Auth's "user" collection in MongoDB
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    emailVerified: { type: Boolean, default: false },
    image: { type: String, default: "" },
    role: {
      type: String,
      enum: ["ADMIN", "OPERATOR", "CUSTOMER"],
      default: "CUSTOMER",
    },
    phone: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
    isActive: { type: Boolean, default: true },
  },
  {
    collection: "user",
    timestamps: true,
    strict: false, // Preserve any extra Better Auth fields safely
  },
);

export const User = mongoose.models.User || mongoose.model("User", userSchema);

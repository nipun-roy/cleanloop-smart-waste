import crypto from "node:crypto";
import mongoose from "mongoose";
import { PAYMENT_STATUSES } from "./CollectionRequest.js";

const paymentSchema = new mongoose.Schema(
  {
    paymentNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CollectionRequest",
      required: true,
      index: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: "usd", lowercase: true },
    status: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "PENDING",
      index: true,
    },
    stripeSessionId: { type: String, default: "", index: true },
    stripePaymentIntentId: { type: String, default: "" },
    paymentMethod: { type: String, default: "Stripe Checkout" },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);

paymentSchema.pre("validate", function () {
  if (!this.paymentNumber) {
    const year = new Date().getFullYear();
    const token = crypto.randomBytes(3).toString("hex").toUpperCase();
    this.paymentNumber = `PAY-${year}-${token}`;
  }
});

export const Payment =
  mongoose.models.Payment || mongoose.model("Payment", paymentSchema);

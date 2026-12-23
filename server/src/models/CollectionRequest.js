import crypto from "node:crypto";
import mongoose from "mongoose";

export const REQUEST_STATUSES = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

export const PAYMENT_STATUSES = ["UNPAID", "PENDING", "PAID", "FAILED"];

const requestItemSchema = new mongoose.Schema(
  {
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "WasteCategory",
      required: true,
    },
    categoryName: { type: String, required: true, trim: true },
    ratePerKg: { type: Number, required: true, min: 0 },
    estimatedKg: { type: Number, required: true, min: 0.1 },
    actualKg: { type: Number, default: null, min: 0 },
    notes: { type: String, default: "", trim: true },
    recyclableKg: { type: Number, default: null, min: 0 },
    nonRecyclableKg: { type: Number, default: null, min: 0 },
    recyclingCenter: { type: String, default: "", trim: true },
    processingNotes: { type: String, default: "", trim: true },
    processingStatus: {
      type: String,
      enum: ["PENDING", "PROCESSED"],
      default: "PENDING",
    },
  },
  { _id: true }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: REQUEST_STATUSES, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    note: { type: String, default: "", trim: true },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const collectionRequestSchema = new mongoose.Schema(
  {
    requestNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    operatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    serviceAreaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ServiceArea",
      required: true,
      index: true,
    },
    pickupAddress: { type: String, required: true, trim: true },
    preferredDate: { type: String, required: true, trim: true },
    timeSlot: { type: String, required: true, trim: true },
    scheduledDate: { type: String, default: "", trim: true },
    scheduledTimeSlot: { type: String, default: "", trim: true },
    collectedAt: { type: Date, default: null },
    collectionProofUrl: { type: String, default: "" },
    collectionProofPublicId: { type: String, default: "" },
    items: {
      type: [requestItemSchema],
      validate: [(arr) => arr.length > 0, "At least one waste item is required"],
    },
    wasteImageUrl: { type: String, default: "" },
    wasteImagePublicId: { type: String, default: "" },
    estimatedFee: { type: Number, required: true, min: 0 },
    finalFee: { type: Number, default: null, min: 0 },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: "REQUESTED",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "UNPAID",
      index: true,
    },
    operatorNotes: { type: String, default: "", trim: true },
    rejectionReason: { type: String, default: "", trim: true },
    sorting: {
      recycledKg: { type: Number, default: 0, min: 0 },
      residueKg: { type: Number, default: 0, min: 0 },
      facilityName: { type: String, default: "", trim: true },
      sortedAt: { type: Date, default: null },
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  { timestamps: true }
);

collectionRequestSchema.pre("validate", function () {
  if (!this.requestNumber) {
    const year = new Date().getFullYear();
    const token = crypto.randomBytes(3).toString("hex").toUpperCase();
    this.requestNumber = `REQ-${year}-${token}`;
  }
});

export const CollectionRequest =
  mongoose.models.CollectionRequest ||
  mongoose.model("CollectionRequest", collectionRequestSchema);

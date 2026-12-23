import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { User } from "../../models/User.js";
import { CollectionRequest } from "../../models/CollectionRequest.js";
import { verifyJwt, invalidateUserCache } from "../../middlewares/verifyJwt.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validate } from "../../middlewares/validate.js";
import { ApiError } from "../../middlewares/errorHandler.js";
import { hashPassword } from "../../utils/password.js";

const router = Router();

const createOperatorSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  phone: z.string().max(30).optional().default(""),
  address: z.string().max(250).optional().default(""),
  serviceAreaId: z.string().optional().default(""),
  vehicleCode: z.string().max(30).optional().default(""),
});

const updateOperatorSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().max(30).optional(),
  address: z.string().max(250).optional(),
  serviceAreaId: z.string().optional(),
  vehicleCode: z.string().max(30).optional(),
  isActive: z.boolean().optional(),
});

router.get("/", verifyJwt, requireRole("ADMIN"), async (_req, res) => {
  const operators = await User.find({ role: "OPERATOR" })
    .sort({ createdAt: -1 })
    .lean();

  const counts = await CollectionRequest.aggregate([
    { $match: { operatorId: { $ne: null }, status: "COMPLETED" } },
    { $group: { _id: "$operatorId", completedPickups: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.completedPickups]));

  const enriched = operators.map((op) => ({
    ...op,
    id: String(op._id),
    completedPickups: countMap.get(String(op._id)) || 0,
  }));

  res.json({ success: true, operators: enriched });
});

router.post(
  "/",
  verifyJwt,
  requireRole("ADMIN"),
  validate(createOperatorSchema),
  async (req, res, next) => {
    const email = req.body.email.toLowerCase().trim();
    const db = mongoose.connection.db;
    const usersCol = db.collection("user");
    const accountsCol = db.collection("account");

    const existing = await usersCol.findOne({ email });
    if (existing) {
      return next(new ApiError(409, "A user with this email already exists"));
    }

    const now = new Date();
    const userId = new mongoose.Types.ObjectId();

    const doc = {
      _id: userId,
      name: req.body.name.trim(),
      email,
      emailVerified: true,
      image: "",
      role: "OPERATOR",
      phone: req.body.phone,
      address: req.body.address,
      serviceAreaId: req.body.serviceAreaId || null,
      vehicleCode: req.body.vehicleCode,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    await usersCol.insertOne(doc);
    await accountsCol.insertOne({
      accountId: String(userId),
      providerId: "credential",
      userId,
      password: hashPassword(req.body.password),
      createdAt: now,
      updatedAt: now,
    });

    res.status(201).json({
      success: true,
      operator: { ...doc, id: String(userId) },
    });
  }
);

router.patch(
  "/:id",
  verifyJwt,
  requireRole("ADMIN"),
  validate(updateOperatorSchema),
  async (req, res, next) => {
    const operator = await User.findOneAndUpdate(
      { _id: req.params.id, role: "OPERATOR" },
      { $set: req.body },
      { new: true }
    ).lean();

    if (!operator) {
      return next(new ApiError(404, "Operator not found"));
    }
    invalidateUserCache(req.params.id);
    res.json({ success: true, operator: { ...operator, id: String(operator._id) } });
  }
);

router.delete("/:id", verifyJwt, requireRole("ADMIN"), async (req, res, next) => {
  const operator = await User.findOne({ _id: req.params.id, role: "OPERATOR" });
  if (!operator) {
    return next(new ApiError(404, "Operator not found"));
  }

  const hasRequests = await CollectionRequest.exists({ operatorId: operator._id });
  if (hasRequests) {
    operator.isActive = false;
    await operator.save();
    invalidateUserCache(req.params.id);
    return res.json({
      success: true,
      deactivated: true,
      message:
        "Operator has existing collection records and has been deactivated instead of deleted.",
    });
  }

  const db = mongoose.connection.db;
  await db.collection("account").deleteMany({ userId: operator._id });
  await db.collection("session").deleteMany({ userId: operator._id });
  await db.collection("user").deleteOne({ _id: operator._id });
  invalidateUserCache(req.params.id);

  res.json({ success: true, deactivated: false, message: "Operator account deleted" });
});

export default router;

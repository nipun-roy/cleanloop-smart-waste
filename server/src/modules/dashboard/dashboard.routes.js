import { Router } from "express";
import mongoose from "mongoose";
import { User } from "../../models/User.js";
import { CollectionRequest } from "../../models/CollectionRequest.js";
import { Payment } from "../../models/Payment.js";
import { verifyJwt } from "../../middlewares/verifyJwt.js";
import { requireRole } from "../../middlewares/requireRole.js";

const router = Router();

router.get("/admin", verifyJwt, requireRole("ADMIN"), async (_req, res) => {
  const [
    totalCustomers,
    totalOperators,
    totalRequests,
    pendingRequests,
    scheduledPickups,
    completedRequests,
    collectedAgg,
    sortingAgg,
    revenueAgg,
  ] = await Promise.all([
    User.countDocuments({ role: "CUSTOMER" }),
    User.countDocuments({ role: "OPERATOR" }),
    CollectionRequest.countDocuments(),
    CollectionRequest.countDocuments({ status: "REQUESTED" }),
    CollectionRequest.countDocuments({ status: "SCHEDULED" }),
    CollectionRequest.countDocuments({ status: "COMPLETED" }),
    CollectionRequest.aggregate([
      { $unwind: "$items" },
      { $match: { "items.actualKg": { $gt: 0 } } },
      { $group: { _id: null, totalCollectedKg: { $sum: "$items.actualKg" } } },
    ]),
    CollectionRequest.aggregate([
      {
        $group: {
          _id: null,
          totalRecycledKg: { $sum: "$sorting.recycledKg" },
          totalResidueKg: { $sum: "$sorting.residueKg" },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { status: "PAID" } },
      { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
    ]),
  ]);

  const recycledKg = sortingAgg[0]?.totalRecycledKg || 0;
  const residueKg = sortingAgg[0]?.totalResidueKg || 0;
  const actualCollectedKg = collectedAgg[0]?.totalCollectedKg || 0;
  const totalWasteCollectedKg = Math.max(actualCollectedKg, recycledKg + residueKg);

  res.json({
    success: true,
    stats: {
      totalCustomers,
      totalOperators,
      totalRequests,
      pendingRequests,
      scheduledPickups,
      completedRequests,
      totalWasteCollectedKg: Number(totalWasteCollectedKg.toFixed(2)),
      totalRecycledKg: Number(recycledKg.toFixed(2)),
      totalResidueKg: Number(residueKg.toFixed(2)),
      totalRevenue: Number((revenueAgg[0]?.totalRevenue || 0).toFixed(2)),
    },
  });
});

router.get("/operator", verifyJwt, requireRole("OPERATOR"), async (req, res) => {
  const operatorObjId = new mongoose.Types.ObjectId(req.user.id);
  const [assignedCount, scheduledCount, completedCount, collectedAgg, sortingAgg] =
    await Promise.all([
      CollectionRequest.countDocuments({ operatorId: operatorObjId }),
      CollectionRequest.countDocuments({
        operatorId: operatorObjId,
        status: "SCHEDULED",
      }),
      CollectionRequest.countDocuments({
        operatorId: operatorObjId,
        status: "COMPLETED",
      }),
      CollectionRequest.aggregate([
        { $match: { operatorId: operatorObjId } },
        { $unwind: "$items" },
        { $match: { "items.actualKg": { $gt: 0 } } },
        { $group: { _id: null, totalCollectedKg: { $sum: "$items.actualKg" } } },
      ]),
      CollectionRequest.aggregate([
        { $match: { operatorId: operatorObjId } },
        {
          $group: {
            _id: null,
            recycledKg: { $sum: "$sorting.recycledKg" },
            residueKg: { $sum: "$sorting.residueKg" },
          },
        },
      ]),
    ]);

  const recycledKg = sortingAgg[0]?.recycledKg || 0;
  const residueKg = sortingAgg[0]?.residueKg || 0;
  const actualCollectedKg = collectedAgg[0]?.totalCollectedKg || 0;

  res.json({
    success: true,
    stats: {
      assignedCount,
      scheduledCount,
      completedCount,
      collectedKg: Number(Math.max(actualCollectedKg, recycledKg + residueKg).toFixed(2)),
      sortedRecycledKg: Number(recycledKg.toFixed(2)),
    },
  });
});

router.get("/customer", verifyJwt, requireRole("CUSTOMER"), async (req, res) => {
  const customerObjId = new mongoose.Types.ObjectId(req.user.id);
  const [activeRequests, completedPickups, weightAgg, unpaidAgg] =
    await Promise.all([
      CollectionRequest.countDocuments({
        customerId: customerObjId,
        status: {
          $in: [
            "REQUESTED",
            "APPROVED",
            "SCHEDULED",
            "COLLECTED",
            "AWAITING_PAYMENT",
          ],
        },
      }),
      CollectionRequest.countDocuments({
        customerId: customerObjId,
        status: "COMPLETED",
      }),
      CollectionRequest.aggregate([
        { $match: { customerId: customerObjId } },
        {
          $group: {
            _id: null,
            recycledKg: { $sum: "$sorting.recycledKg" },
          },
        },
      ]),
      CollectionRequest.aggregate([
        {
          $match: {
            customerId: customerObjId,
            status: { $in: ["AWAITING_PAYMENT", "COMPLETED"] },
            paymentStatus: { $in: ["UNPAID", "PENDING", "FAILED"] },
          },
        },
        {
          $group: {
            _id: null,
            amountDue: {
              $sum: { $ifNull: ["$finalFee", "$estimatedFee"] },
            },
          },
        },
      ]),
    ]);

  res.json({
    success: true,
    stats: {
      activeRequests,
      completedPickups,
      totalRecycledKg: Number((weightAgg[0]?.recycledKg || 0).toFixed(2)),
      amountDue: Number((unpaidAgg[0]?.amountDue || 0).toFixed(2)),
    },
  });
});

export default router;

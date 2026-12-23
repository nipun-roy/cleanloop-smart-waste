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
    monthlyRequestsAgg,
    monthlyRevenueAgg,
    categoryDistAgg,
    areaDistAgg,
    recyclingCenterAgg,
    statusDistAgg,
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
    // Challenge 3: Monthly Collection Requests & Weight
    CollectionRequest.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          requests: { $sum: 1 },
          recycledKg: { $sum: { $ifNull: ["$sorting.recycledKg", 0] } },
          residueKg: { $sum: { $ifNull: ["$sorting.residueKg", 0] } },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    // Challenge 3: Monthly Revenue
    Payment.aggregate([
      { $match: { status: "PAID" } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: { $ifNull: ["$paidAt", "$createdAt"] },
            },
          },
          revenue: { $sum: "$amount" },
          transactions: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    // Challenge 3: Total Collected Waste by Category
    CollectionRequest.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.categoryName",
          collectedKg: {
            $sum: { $ifNull: ["$items.actualKg", "$items.estimatedKg"] },
          },
          actualKg: { $sum: { $ifNull: ["$items.actualKg", 0] } },
          requests: { $sum: 1 },
        },
      },
      { $sort: { collectedKg: -1 } },
    ]),
    // Challenge 3: Area-wise Collection Statistics
    CollectionRequest.aggregate([
      {
        $lookup: {
          from: "serviceareas",
          localField: "serviceAreaId",
          foreignField: "_id",
          as: "area",
        },
      },
      { $unwind: { path: "$area", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ["$area.name", "Unassigned Area"] },
          requests: { $sum: 1 },
          recycledKg: { $sum: { $ifNull: ["$sorting.recycledKg", 0] } },
          revenue: { $sum: { $ifNull: ["$finalFee", "$estimatedFee"] } },
        },
      },
      { $sort: { requests: -1 } },
    ]),
    // Challenge 3: Recycling Center Performance
    CollectionRequest.aggregate([
      { $match: { "sorting.facilityName": { $exists: true, $ne: "" } } },
      {
        $group: {
          _id: "$sorting.facilityName",
          batches: { $sum: 1 },
          recycledKg: { $sum: { $ifNull: ["$sorting.recycledKg", 0] } },
          nonRecyclableKg: { $sum: { $ifNull: ["$sorting.residueKg", 0] } },
        },
      },
      { $sort: { recycledKg: -1 } },
    ]),
    // Challenge 3: Collection Request Status Distribution
    CollectionRequest.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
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
    charts: {
      monthlyRequests: monthlyRequestsAgg.map((m) => ({
        month: m._id,
        requests: m.requests,
        recycledKg: Number(m.recycledKg.toFixed(2)),
        nonRecyclableKg: Number(m.residueKg.toFixed(2)),
      })),
      monthlyRevenue: monthlyRevenueAgg.map((m) => ({
        month: m._id,
        revenue: Number(m.revenue.toFixed(2)),
        transactions: m.transactions,
      })),
      categoryDistribution: categoryDistAgg.map((c) => ({
        category: c._id || "Unknown",
        collectedKg: Number(c.collectedKg.toFixed(2)),
        actualKg: Number(c.actualKg.toFixed(2)),
        requests: c.requests,
      })),
      areaDistribution: areaDistAgg.map((a) => ({
        area: a._id,
        requests: a.requests,
        recycledKg: Number(a.recycledKg.toFixed(2)),
        revenue: Number(a.revenue.toFixed(2)),
      })),
      recyclingCenterPerformance: recyclingCenterAgg.map((r) => ({
        center: r._id,
        batches: r.batches,
        recycledKg: Number(r.recycledKg.toFixed(2)),
        nonRecyclableKg: Number(r.nonRecyclableKg.toFixed(2)),
      })),
      statusDistribution: statusDistAgg.map((s) => ({
        status: s._id,
        count: s.count,
      })),
      recycledVsNonRecycled: [
        { name: "Recycled", value: Number(recycledKg.toFixed(2)) },
        { name: "Non-Recyclable", value: Number(residueKg.toFixed(2)) },
      ],
    },
  });
});

router.get("/operator", verifyJwt, requireRole("OPERATOR"), async (req, res) => {
  const operatorObjId = new mongoose.Types.ObjectId(req.user.id);
  const [
    assignedCount,
    newAssignedCount,
    scheduledCount,
    collectedCount,
    completedCount,
    collectedAgg,
    sortingAgg,
    categoryDistAgg,
    statusDistAgg,
  ] = await Promise.all([
    CollectionRequest.countDocuments({ operatorId: operatorObjId }),
    CollectionRequest.countDocuments({
      operatorId: operatorObjId,
      status: "APPROVED",
    }),
    CollectionRequest.countDocuments({
      operatorId: operatorObjId,
      status: "SCHEDULED",
    }),
    CollectionRequest.countDocuments({
      operatorId: operatorObjId,
      status: { $in: ["COLLECTED", "AWAITING_PAYMENT", "PAID"] },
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
    CollectionRequest.aggregate([
      { $match: { operatorId: operatorObjId } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.categoryName",
          collectedKg: {
            $sum: { $ifNull: ["$items.actualKg", "$items.estimatedKg"] },
          },
        },
      },
      { $sort: { collectedKg: -1 } },
    ]),
    CollectionRequest.aggregate([
      { $match: { operatorId: operatorObjId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const recycledKg = sortingAgg[0]?.recycledKg || 0;
  const residueKg = sortingAgg[0]?.residueKg || 0;
  const actualCollectedKg = collectedAgg[0]?.totalCollectedKg || 0;

  res.json({
    success: true,
    stats: {
      assignedCount,
      newAssignedCount,
      scheduledCount,
      collectedCount,
      completedCount,
      collectedKg: Number(Math.max(actualCollectedKg, recycledKg + residueKg).toFixed(2)),
      sortedRecycledKg: Number(recycledKg.toFixed(2)),
    },
    charts: {
      categoryDistribution: categoryDistAgg.map((c) => ({
        category: c._id || "Unknown",
        collectedKg: Number(c.collectedKg.toFixed(2)),
      })),
      statusDistribution: statusDistAgg.map((s) => ({
        status: s._id,
        count: s.count,
      })),
    },
  });
});

router.get("/customer", verifyJwt, requireRole("CUSTOMER"), async (req, res) => {
  const customerObjId = new mongoose.Types.ObjectId(req.user.id);
  const [
    totalRequests,
    pendingRequests,
    scheduledPickups,
    activeRequests,
    completedPickups,
    collectedWeightAgg,
    weightAgg,
    paidAgg,
    unpaidAgg,
    statusDistAgg,
  ] = await Promise.all([
    CollectionRequest.countDocuments({ customerId: customerObjId }),
    CollectionRequest.countDocuments({
      customerId: customerObjId,
      status: { $in: ["REQUESTED", "APPROVED"] },
    }),
    CollectionRequest.countDocuments({
      customerId: customerObjId,
      status: "SCHEDULED",
    }),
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
      { $unwind: "$items" },
      { $match: { "items.actualKg": { $gt: 0 } } },
      { $group: { _id: null, totalCollectedKg: { $sum: "$items.actualKg" } } },
    ]),
    CollectionRequest.aggregate([
      { $match: { customerId: customerObjId } },
      {
        $group: {
          _id: null,
          recycledKg: { $sum: "$sorting.recycledKg" },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { customerId: customerObjId, status: "PAID" } },
      { $group: { _id: null, totalPaid: { $sum: "$amount" } } },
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
    CollectionRequest.aggregate([
      { $match: { customerId: customerObjId } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  res.json({
    success: true,
    stats: {
      totalRequests,
      pendingRequests,
      scheduledPickups,
      activeRequests,
      completedPickups,
      totalWasteCollectedKg: Number(
        (collectedWeightAgg[0]?.totalCollectedKg || 0).toFixed(2)
      ),
      totalRecycledKg: Number((weightAgg[0]?.recycledKg || 0).toFixed(2)),
      totalAmountPaid: Number((paidAgg[0]?.totalPaid || 0).toFixed(2)),
      amountDue: Number((unpaidAgg[0]?.amountDue || 0).toFixed(2)),
    },
    statusDistribution: statusDistAgg.map((s) => ({
      status: s._id,
      count: s.count,
    })),
  });
});

export default router;

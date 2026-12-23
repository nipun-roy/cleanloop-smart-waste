import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { CollectionRequest } from "../../models/CollectionRequest.js";
import { WasteCategory } from "../../models/WasteCategory.js";
import { ServiceArea } from "../../models/ServiceArea.js";
import { User } from "../../models/User.js";
import { createNotification } from "../../models/Notification.js";
import { verifyJwt } from "../../middlewares/verifyJwt.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validate } from "../../middlewares/validate.js";
import { ApiError } from "../../middlewares/errorHandler.js";

const router = Router();

const createRequestSchema = z.object({
  serviceAreaId: z.string().min(1),
  pickupAddress: z.string().min(5).max(300),
  preferredDate: z.string().min(4).max(30),
  timeSlot: z.string().min(2).max(60),
  wasteImageUrl: z.string().url().optional().or(z.literal("")).default(""),
  wasteImagePublicId: z.string().optional().default(""),
  items: z
    .array(
      z.object({
        categoryId: z.string().min(1),
        estimatedKg: z.coerce.number().min(0.1).max(10000),
        notes: z.string().max(300).optional().default(""),
      })
    )
    .min(1),
});

const reviewSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED"]),
  reason: z.string().max(400).optional().default(""),
  operatorId: z.string().optional().default(""),
});

const assignSchema = z.object({
  operatorId: z.string().nullable().optional().default(""),
});

const scheduleSchema = z.object({
  scheduledDate: z.string().min(4).max(30),
  scheduledTimeSlot: z.string().min(2).max(60),
});

const collectSchema = z.object({
  items: z
    .array(
      z.object({
        categoryId: z.string().min(1),
        actualKg: z.coerce.number().min(0.1).max(10000),
      })
    )
    .min(1),
  operatorNotes: z.string().max(500).optional().default(""),
  collectionProofUrl: z.string().url().optional().or(z.literal("")).default(""),
  collectionProofPublicId: z.string().optional().default(""),
});

const sortSchema = z.union([
  z.object({
    items: z
      .array(
        z.object({
          categoryId: z.string().min(1),
          recyclableKg: z.coerce.number().min(0),
          nonRecyclableKg: z.coerce.number().min(0),
          recyclingCenter: z.string().max(150).optional().default(""),
          processingNotes: z.string().max(400).optional().default(""),
          processingStatus: z.enum(["PENDING", "PROCESSED"]).default("PROCESSED"),
        })
      )
      .min(1),
    markCompleted: z.boolean().optional().default(true),
  }),
  z.object({
    recycledKg: z.coerce.number().min(0),
    residueKg: z.coerce.number().min(0),
    facilityName: z.string().min(2).max(150),
  }),
]);

async function findRequestByIdOrNumber(idOrNumber) {
  if (mongoose.Types.ObjectId.isValid(idOrNumber)) {
    const byId = await CollectionRequest.findById(idOrNumber);
    if (byId) return byId;
  }
  return CollectionRequest.findOne({ requestNumber: idOrNumber });
}

// GET /api/requests — role-scoped list with search, status/payment filters, sorting, and pagination
router.get("/", verifyJwt, async (req, res) => {
  const filter = {};
  if (req.user.role === "CUSTOMER") {
    filter.customerId = req.user.id;
  } else if (req.user.role === "OPERATOR") {
    filter.operatorId = req.user.id;
  }

  if (req.query.status && req.query.status !== "ALL") {
    filter.status = req.query.status;
  }

  if (req.query.paymentStatus && req.query.paymentStatus !== "ALL") {
    filter.paymentStatus = req.query.paymentStatus;
  }

  if (req.query.search && String(req.query.search).trim()) {
    const rawSearch = String(req.query.search).trim();
    const regex = new RegExp(rawSearch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const orClauses = [{ requestNumber: regex }, { pickupAddress: regex }];

    if (req.user.role === "ADMIN" || req.user.role === "OPERATOR") {
      const matchingUsers = await User.find({
        $or: [{ name: regex }, { email: regex }],
      })
        .select("_id")
        .lean();
      if (matchingUsers.length > 0) {
        orClauses.push({
          customerId: { $in: matchingUsers.map((u) => u._id) },
        });
      }
    }

    filter.$or = orClauses;
  }

  const sortOrder = req.query.sort === "oldest" ? 1 : -1;
  const pageParam = Number(req.query.page);
  const limitParam = Number(req.query.limit);
  const usePagination =
    Number.isFinite(pageParam) &&
    pageParam > 0 &&
    Number.isFinite(limitParam) &&
    limitParam > 0;

  const total = await CollectionRequest.countDocuments(filter);

  let query = CollectionRequest.find(filter)
    .populate("customerId", "name email phone")
    .populate("operatorId", "name email phone vehicleCode")
    .populate("serviceAreaId", "name code city scheduleDays")
    .sort({ createdAt: sortOrder });

  let page = 1;
  let limit = total || 1;

  if (usePagination) {
    page = Math.max(1, Math.floor(pageParam));
    limit = Math.min(100, Math.max(1, Math.floor(limitParam)));
    query = query.skip((page - 1) * limit).limit(limit);
  }

  const requests = await query.lean();

  res.json({
    success: true,
    requests,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

// GET /api/requests/:id — single request details
router.get("/:id", verifyJwt, async (req, res, next) => {
  const doc = await findRequestByIdOrNumber(req.params.id);
  if (!doc) {
    return next(new ApiError(404, "Collection request not found"));
  }

  if (
    req.user.role === "CUSTOMER" &&
    String(doc.customerId) !== String(req.user.id)
  ) {
    return next(new ApiError(403, "You do not have access to this request"));
  }

  if (
    req.user.role === "OPERATOR" &&
    String(doc.operatorId || "") !== String(req.user.id)
  ) {
    return next(new ApiError(403, "This request is not assigned to you"));
  }

  await doc.populate([
    { path: "customerId", select: "name email phone" },
    { path: "operatorId", select: "name email phone vehicleCode" },
    { path: "serviceAreaId", select: "name code city scheduleDays" },
  ]);

  res.json({ success: true, request: doc });
});

// POST /api/requests — Customer creates new pickup request
router.post(
  "/",
  verifyJwt,
  requireRole("CUSTOMER"),
  validate(createRequestSchema),
  async (req, res, next) => {
    const area = await ServiceArea.findOne({
      _id: req.body.serviceAreaId,
      isActive: true,
    }).lean();
    if (!area) {
      return next(new ApiError(400, "Selected service area is invalid or inactive"));
    }

    const categoryIds = req.body.items.map((i) => i.categoryId);
    const categories = await WasteCategory.find({
      _id: { $in: categoryIds },
      isActive: true,
    }).lean();

    const catMap = new Map(categories.map((c) => [String(c._id), c]));
    const resolvedItems = [];
    let estimatedFee = 0;

    for (const item of req.body.items) {
      const cat = catMap.get(String(item.categoryId));
      if (!cat) {
        return next(
          new ApiError(400, `Waste category ${item.categoryId} is invalid or inactive`)
        );
      }
      estimatedFee += item.estimatedKg * cat.ratePerKg;
      resolvedItems.push({
        categoryId: cat._id,
        categoryName: cat.name,
        ratePerKg: cat.ratePerKg,
        estimatedKg: item.estimatedKg,
        actualKg: null,
        notes: item.notes || "",
        processingStatus: "PENDING",
      });
    }

    const request = await CollectionRequest.create({
      customerId: req.user.id,
      serviceAreaId: area._id,
      pickupAddress: req.body.pickupAddress,
      preferredDate: req.body.preferredDate,
      timeSlot: req.body.timeSlot,
      wasteImageUrl: req.body.wasteImageUrl,
      wasteImagePublicId: req.body.wasteImagePublicId,
      items: resolvedItems,
      estimatedFee: Number(estimatedFee.toFixed(2)),
      status: "REQUESTED",
      paymentStatus: "UNPAID",
      statusHistory: [
        {
          status: "REQUESTED",
          changedBy: req.user.id,
          note: "Collection request submitted by customer",
        },
      ],
    });

    const admins = await User.find({ role: "ADMIN", isActive: { $ne: false } })
      .select("_id")
      .lean();
    await Promise.all(
      admins.map((admin) =>
        createNotification({
          userId: admin._id,
          title: "New Collection Request",
          message: `${req.user.name || "A customer"} submitted ${request.requestNumber} in ${area.name}.`,
          type: "NEW_REQUEST",
          link: "/admin/requests",
        })
      )
    );

    res.status(201).json({ success: true, request });
  }
);

// PATCH /api/requests/:id/cancel — Customer cancels while REQUESTED, APPROVED, or SCHEDULED
router.patch(
  "/:id/cancel",
  verifyJwt,
  requireRole("CUSTOMER"),
  async (req, res, next) => {
    const doc = await findRequestByIdOrNumber(req.params.id);
    if (!doc) return next(new ApiError(404, "Collection request not found"));
    if (String(doc.customerId) !== String(req.user.id)) {
      return next(new ApiError(403, "You can only cancel your own requests"));
    }
    if (!["REQUESTED", "APPROVED", "SCHEDULED"].includes(doc.status)) {
      return next(
        new ApiError(400, `Cannot cancel a request in ${doc.status} status`)
      );
    }

    doc.status = "CANCELLED";
    doc.statusHistory.push({
      status: "CANCELLED",
      changedBy: req.user.id,
      note: "Cancelled by customer",
    });
    await doc.save();

    res.json({ success: true, request: doc });
  }
);

// PATCH /api/requests/:id/review — Admin approves (optionally assigning operator) or rejects with reason
router.patch(
  "/:id/review",
  verifyJwt,
  requireRole("ADMIN"),
  validate(reviewSchema),
  async (req, res, next) => {
    const doc = await findRequestByIdOrNumber(req.params.id);
    if (!doc) return next(new ApiError(404, "Collection request not found"));
    if (doc.status !== "REQUESTED") {
      return next(
        new ApiError(400, `Only REQUESTED items can be reviewed (current: ${doc.status})`)
      );
    }

    if (req.body.decision === "REJECTED") {
      const reason = (req.body.reason || "").trim();
      if (!reason) {
        return next(new ApiError(400, "A rejection reason is required"));
      }
      doc.status = "REJECTED";
      doc.rejectionReason = reason;
      doc.statusHistory.push({
        status: "REJECTED",
        changedBy: req.user.id,
        note: reason,
      });
      await doc.save();

      await createNotification({
        userId: doc.customerId,
        title: "Collection Request Rejected",
        message: `${doc.requestNumber} was rejected: ${reason}`,
        type: "REQUEST_REJECTED",
        link: `/dashboard/requests/${doc.requestNumber}`,
      });

      return res.json({ success: true, request: doc });
    }

    // APPROVED
    let assignedOperator = null;
    if (req.body.operatorId && req.body.operatorId.trim()) {
      assignedOperator = await User.findOne({
        _id: req.body.operatorId.trim(),
        role: "OPERATOR",
        isActive: { $ne: false },
      }).lean();
      if (!assignedOperator) {
        return next(new ApiError(400, "Selected operator is invalid or inactive"));
      }
      doc.operatorId = assignedOperator._id;
    }

    doc.status = "APPROVED";
    doc.statusHistory.push({
      status: "APPROVED",
      changedBy: req.user.id,
      note: assignedOperator
        ? `Approved and assigned to operator ${assignedOperator.name}`
        : req.body.reason || "Approved by administrator",
    });
    await doc.save();

    await createNotification({
      userId: doc.customerId,
      title: "Collection Request Approved",
      message: `${doc.requestNumber} has been approved${assignedOperator ? ` and assigned to ${assignedOperator.name}` : ""}.`,
      type: "REQUEST_APPROVED",
      link: `/dashboard/requests/${doc.requestNumber}`,
    });

    if (assignedOperator) {
      await createNotification({
        userId: assignedOperator._id,
        title: "New Pickup Assigned",
        message: `${doc.requestNumber} has been assigned to you. Please confirm pickup schedule.`,
        type: "REQUEST_APPROVED",
        link: `/operator/requests/${doc.requestNumber}`,
      });
    }

    res.json({ success: true, request: doc });
  }
);

// PATCH /api/requests/:id/assign — Admin assigns, reassigns, or unassigns Operator
router.patch(
  "/:id/assign",
  verifyJwt,
  requireRole("ADMIN"),
  validate(assignSchema),
  async (req, res, next) => {
    const doc = await findRequestByIdOrNumber(req.params.id);
    if (!doc) return next(new ApiError(404, "Collection request not found"));

    if (!["REQUESTED", "APPROVED", "SCHEDULED"].includes(doc.status)) {
      return next(
        new ApiError(
          400,
          `Cannot change operator once request is in ${doc.status} status`
        )
      );
    }

    const nextOperatorId = (req.body.operatorId || "").trim();

    if (!nextOperatorId) {
      doc.operatorId = null;
      if (doc.status === "SCHEDULED") {
        doc.status = "APPROVED";
      }
      doc.statusHistory.push({
        status: doc.status,
        changedBy: req.user.id,
        note: "Operator unassigned by admin",
      });
      await doc.save();
      return res.json({ success: true, unassigned: true, request: doc });
    }

    const operator = await User.findOne({
      _id: nextOperatorId,
      role: "OPERATOR",
      isActive: { $ne: false },
    }).lean();
    if (!operator) {
      return next(new ApiError(400, "Selected operator is invalid or inactive"));
    }

    const isReassign = Boolean(doc.operatorId);
    doc.operatorId = operator._id;
    if (doc.status === "REQUESTED") {
      doc.status = "APPROVED";
    }
    doc.statusHistory.push({
      status: doc.status,
      changedBy: req.user.id,
      note: isReassign
        ? `Reassigned to operator ${operator.name}`
        : `Assigned to operator ${operator.name}`,
    });
    await doc.save();

    await Promise.all([
      createNotification({
        userId: doc.customerId,
        title: isReassign ? "Operator Reassigned" : "Operator Assigned",
        message: `${operator.name} has been assigned to your request ${doc.requestNumber}.`,
        type: "REQUEST_APPROVED",
        link: `/dashboard/requests/${doc.requestNumber}`,
      }),
      createNotification({
        userId: operator._id,
        title: "Pickup Assignment",
        message: `${doc.requestNumber} (${doc.pickupAddress}) has been assigned to you.`,
        type: "REQUEST_APPROVED",
        link: `/operator/requests/${doc.requestNumber}`,
      }),
    ]);

    res.json({ success: true, reassigned: isReassign, request: doc });
  }
);

// PATCH /api/requests/:id/schedule — Operator confirms pickup date and time slot -> SCHEDULED
router.patch(
  "/:id/schedule",
  verifyJwt,
  requireRole("OPERATOR", "ADMIN"),
  validate(scheduleSchema),
  async (req, res, next) => {
    const doc = await findRequestByIdOrNumber(req.params.id);
    if (!doc) return next(new ApiError(404, "Collection request not found"));

    if (
      req.user.role === "OPERATOR" &&
      String(doc.operatorId || "") !== String(req.user.id)
    ) {
      return next(new ApiError(403, "This request is not assigned to you"));
    }

    if (!["APPROVED", "SCHEDULED"].includes(doc.status)) {
      return next(
        new ApiError(
          400,
          `Request must be APPROVED before scheduling pickup (current: ${doc.status})`
        )
      );
    }

    doc.scheduledDate = req.body.scheduledDate;
    doc.scheduledTimeSlot = req.body.scheduledTimeSlot;
    doc.preferredDate = req.body.scheduledDate;
    doc.timeSlot = req.body.scheduledTimeSlot;
    doc.status = "SCHEDULED";
    doc.statusHistory.push({
      status: "SCHEDULED",
      changedBy: req.user.id,
      note: `Pickup confirmed for ${req.body.scheduledDate} (${req.body.scheduledTimeSlot})`,
    });
    await doc.save();

    await createNotification({
      userId: doc.customerId,
      title: "Pickup Scheduled",
      message: `Your pickup for ${doc.requestNumber} is scheduled on ${req.body.scheduledDate} (${req.body.scheduledTimeSlot}).`,
      type: "PICKUP_SCHEDULED",
      link: `/dashboard/requests/${doc.requestNumber}`,
    });

    res.json({ success: true, request: doc });
  }
);

// PATCH /api/requests/:id/undo — Admin undoes last pre-collection transition
router.patch(
  "/:id/undo",
  verifyJwt,
  requireRole("ADMIN"),
  async (req, res, next) => {
    const doc = await findRequestByIdOrNumber(req.params.id);
    if (!doc) return next(new ApiError(404, "Collection request not found"));

    const previousStatus = doc.status;

    if (doc.status === "SCHEDULED") {
      doc.status = "APPROVED";
    } else if (["APPROVED", "REJECTED", "CANCELLED"].includes(doc.status)) {
      doc.operatorId = null;
      doc.status = "REQUESTED";
      doc.rejectionReason = "";
    } else {
      return next(
        new ApiError(400, `Cannot undo a request in ${doc.status} status`)
      );
    }

    doc.statusHistory.push({
      status: doc.status,
      changedBy: req.user.id,
      note: `Admin undid status from ${previousStatus} back to ${doc.status}`,
    });
    await doc.save();

    res.json({ success: true, request: doc });
  }
);

// PATCH /api/requests/:id/collect — Operator records actual weight, optional proof image, & invoices customer
router.patch(
  "/:id/collect",
  verifyJwt,
  requireRole("OPERATOR", "ADMIN"),
  validate(collectSchema),
  async (req, res, next) => {
    const doc = await findRequestByIdOrNumber(req.params.id);
    if (!doc) return next(new ApiError(404, "Collection request not found"));

    if (
      req.user.role === "OPERATOR" &&
      String(doc.operatorId || "") !== String(req.user.id)
    ) {
      return next(new ApiError(403, "This request is not assigned to you"));
    }

    if (!["APPROVED", "SCHEDULED", "COLLECTED"].includes(doc.status)) {
      return next(
        new ApiError(
          400,
          `Request must be SCHEDULED before collection (current: ${doc.status})`
        )
      );
    }

    const weightMap = new Map(
      req.body.items.map((i) => [String(i.categoryId), i.actualKg])
    );

    let finalFee = 0;
    for (const item of doc.items) {
      const actual = weightMap.get(String(item.categoryId));
      if (actual != null && actual <= 0) {
        return next(new ApiError(400, "Actual collected weight must be greater than 0"));
      }
      item.actualKg = actual != null ? actual : item.estimatedKg;
      finalFee += item.actualKg * item.ratePerKg;
    }

    doc.finalFee = Number(finalFee.toFixed(2));
    doc.operatorNotes = req.body.operatorNotes || doc.operatorNotes;
    if (req.body.collectionProofUrl) {
      doc.collectionProofUrl = req.body.collectionProofUrl;
      doc.collectionProofPublicId = req.body.collectionProofPublicId || "";
    }
    doc.collectedAt = new Date();
    doc.status = "AWAITING_PAYMENT";
    doc.paymentStatus = "UNPAID";
    doc.statusHistory.push(
      {
        status: "COLLECTED",
        changedBy: req.user.id,
        note: "Scale-verified weight recorded on site",
      },
      {
        status: "AWAITING_PAYMENT",
        changedBy: req.user.id,
        note: `Final invoice generated: $${doc.finalFee.toFixed(2)}`,
      }
    );
    await doc.save();

    await createNotification({
      userId: doc.customerId,
      title: "Waste Collected — Payment Ready",
      message: `${doc.requestNumber} was collected. Final fee is $${doc.finalFee.toFixed(2)}. Please proceed to payment.`,
      type: "WASTE_COLLECTED",
      link: `/dashboard/requests/${doc.requestNumber}`,
    });

    res.json({ success: true, request: doc });
  }
);

// PATCH /api/requests/:id/sort — Operator logs per-category or batch recycling with strict weight validation
router.patch(
  "/:id/sort",
  verifyJwt,
  requireRole("OPERATOR", "ADMIN"),
  validate(sortSchema),
  async (req, res, next) => {
    const doc = await findRequestByIdOrNumber(req.params.id);
    if (!doc) return next(new ApiError(404, "Collection request not found"));

    if (
      req.user.role === "OPERATOR" &&
      String(doc.operatorId || "") !== String(req.user.id)
    ) {
      return next(new ApiError(403, "This request is not assigned to you"));
    }

    if (doc.paymentStatus !== "PAID" || doc.status !== "PAID") {
      return next(
        new ApiError(
          400,
          "Customer payment must be PAID before sorting and completing this request"
        )
      );
    }

    if (Array.isArray(req.body.items)) {
      // Per-category recycling workflow (Section 5.2 E)
      const payloadMap = new Map(
        req.body.items.map((i) => [String(i.categoryId), i])
      );

      for (const item of doc.items) {
        const update = payloadMap.get(String(item.categoryId));
        if (!update) continue;

        const actual = Number(item.actualKg ?? item.estimatedKg ?? 0);
        const sum = Number(update.recyclableKg) + Number(update.nonRecyclableKg);
        if (Math.abs(sum - actual) > 0.05) {
          return next(
            new ApiError(
              400,
              `${item.categoryName}: Recyclable (${update.recyclableKg} kg) + Non-recyclable (${update.nonRecyclableKg} kg) must equal Actual Collected Weight (${actual.toFixed(2)} kg)`
            )
          );
        }

        item.recyclableKg = Number(update.recyclableKg);
        item.nonRecyclableKg = Number(update.nonRecyclableKg);
        item.recyclingCenter = (update.recyclingCenter || "").trim();
        item.processingNotes = (update.processingNotes || "").trim();
        item.processingStatus = update.processingStatus || "PROCESSED";
      }

      const totalRecycled = doc.items.reduce(
        (s, i) => s + Number(i.recyclableKg || 0),
        0
      );
      const totalResidue = doc.items.reduce(
        (s, i) => s + Number(i.nonRecyclableKg || 0),
        0
      );
      const centers = [
        ...new Set(doc.items.map((i) => i.recyclingCenter).filter(Boolean)),
      ];

      doc.sorting = {
        recycledKg: Number(totalRecycled.toFixed(2)),
        residueKg: Number(totalResidue.toFixed(2)),
        facilityName: centers.join(", ") || "Certified Sorting Hub",
        sortedAt: new Date(),
      };

      const allProcessed = doc.items.every(
        (i) => i.processingStatus === "PROCESSED"
      );

      if (allProcessed && req.body.markCompleted !== false) {
        doc.status = "COMPLETED";
        doc.statusHistory.push({
          status: "COMPLETED",
          changedBy: req.user.id,
          note: `All categories processed (${totalRecycled.toFixed(1)} kg recycled, ${totalResidue.toFixed(1)} kg non-recyclable)`,
        });
      }

      await doc.save();

      if (doc.status === "COMPLETED") {
        await createNotification({
          userId: doc.customerId,
          title: "Recycling Completed",
          message: `Waste from ${doc.requestNumber} has been sorted and recycled (${totalRecycled.toFixed(1)} kg recycled).`,
          type: "RECYCLING_COMPLETED",
          link: `/dashboard/requests/${doc.requestNumber}`,
        });
      }

      return res.json({ success: true, request: doc });
    }

    // Legacy batch sorting support with strict weight validation
    const totalActual = doc.items.reduce(
      (s, i) => s + Number(i.actualKg ?? i.estimatedKg ?? 0),
      0
    );
    const batchSum = Number(req.body.recycledKg) + Number(req.body.residueKg);
    if (totalActual > 0 && Math.abs(batchSum - totalActual) > 0.05) {
      return next(
        new ApiError(
          400,
          `Recyclable (${req.body.recycledKg} kg) + Non-recyclable (${req.body.residueKg} kg) must equal Actual Collected Weight (${totalActual.toFixed(2)} kg)`
        )
      );
    }

    doc.sorting = {
      recycledKg: req.body.recycledKg,
      residueKg: req.body.residueKg,
      facilityName: req.body.facilityName,
      sortedAt: new Date(),
    };
    for (const item of doc.items) {
      const actual = Number(item.actualKg ?? item.estimatedKg ?? 0);
      const ratio = totalActual > 0 ? req.body.recycledKg / totalActual : 0;
      item.recyclableKg = Number((actual * ratio).toFixed(2));
      item.nonRecyclableKg = Number((actual - item.recyclableKg).toFixed(2));
      item.recyclingCenter = req.body.facilityName;
      item.processingStatus = "PROCESSED";
    }
    doc.status = "COMPLETED";
    doc.statusHistory.push({
      status: "COMPLETED",
      changedBy: req.user.id,
      note: `Sorted at ${req.body.facilityName}: ${req.body.recycledKg} kg recycled, ${req.body.residueKg} kg residue`,
    });
    await doc.save();

    await createNotification({
      userId: doc.customerId,
      title: "Recycling Completed",
      message: `Waste from ${doc.requestNumber} was processed at ${req.body.facilityName} (${req.body.recycledKg} kg recycled).`,
      type: "RECYCLING_COMPLETED",
      link: `/dashboard/requests/${doc.requestNumber}`,
    });

    res.json({ success: true, request: doc });
  }
);

export default router;

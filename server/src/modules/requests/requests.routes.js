import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { CollectionRequest } from "../../models/CollectionRequest.js";
import { WasteCategory } from "../../models/WasteCategory.js";
import { ServiceArea } from "../../models/ServiceArea.js";
import { User } from "../../models/User.js";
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
});

const assignSchema = z.object({
  operatorId: z.string().nullable().optional().default(""),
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
});

const sortSchema = z.object({
  recycledKg: z.coerce.number().min(0),
  residueKg: z.coerce.number().min(0),
  facilityName: z.string().min(2).max(150),
});

async function findRequestByIdOrNumber(idOrNumber) {
  if (mongoose.Types.ObjectId.isValid(idOrNumber)) {
    const byId = await CollectionRequest.findById(idOrNumber);
    if (byId) return byId;
  }
  return CollectionRequest.findOne({ requestNumber: idOrNumber });
}

// GET /api/requests — role-scoped list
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

  if (req.query.search) {
    const regex = new RegExp(String(req.query.search).trim(), "i");
    filter.$or = [{ requestNumber: regex }, { pickupAddress: regex }];
  }

  const requests = await CollectionRequest.find(filter)
    .populate("customerId", "name email phone")
    .populate("operatorId", "name email phone vehicleCode")
    .populate("serviceAreaId", "name code scheduleDays")
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, requests });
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
    { path: "serviceAreaId", select: "name code scheduleDays" },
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

    res.status(201).json({ success: true, request });
  }
);

// PATCH /api/requests/:id/cancel — Customer cancels before pickup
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
    if (!["REQUESTED", "APPROVED"].includes(doc.status)) {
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

// PATCH /api/requests/:id/review — Admin approves or rejects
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

    doc.status = req.body.decision;
    if (req.body.decision === "REJECTED") {
      doc.rejectionReason = req.body.reason || "Rejected by administrator";
    }
    doc.statusHistory.push({
      status: req.body.decision,
      changedBy: req.user.id,
      note: req.body.reason || `Marked ${req.body.decision} by admin`,
    });
    await doc.save();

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
    doc.status = "SCHEDULED";
    doc.statusHistory.push({
      status: "SCHEDULED",
      changedBy: req.user.id,
      note: isReassign
        ? `Reassigned to operator ${operator.name}`
        : `Assigned to operator ${operator.name}`,
    });
    await doc.save();

    res.json({ success: true, reassigned: isReassign, request: doc });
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
      doc.operatorId = null;
      doc.status = "APPROVED";
    } else if (["APPROVED", "REJECTED", "CANCELLED"].includes(doc.status)) {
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

// PATCH /api/requests/:id/collect — Operator records actual weight & invoices customer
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

    if (!["SCHEDULED", "COLLECTED"].includes(doc.status)) {
      return next(
        new ApiError(400, `Request must be SCHEDULED before collection (current: ${doc.status})`)
      );
    }

    const weightMap = new Map(
      req.body.items.map((i) => [String(i.categoryId), i.actualKg])
    );

    let finalFee = 0;
    for (const item of doc.items) {
      const actual = weightMap.get(String(item.categoryId));
      item.actualKg = actual != null ? actual : item.estimatedKg;
      finalFee += item.actualKg * item.ratePerKg;
    }

    doc.finalFee = Number(finalFee.toFixed(2));
    doc.operatorNotes = req.body.operatorNotes || doc.operatorNotes;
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

    res.json({ success: true, request: doc });
  }
);

// PATCH /api/requests/:id/sort — Operator logs sorting & marks COMPLETED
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

    doc.sorting = {
      recycledKg: req.body.recycledKg,
      residueKg: req.body.residueKg,
      facilityName: req.body.facilityName,
      sortedAt: new Date(),
    };
    doc.status = "COMPLETED";
    doc.statusHistory.push({
      status: "COMPLETED",
      changedBy: req.user.id,
      note: `Sorted at ${req.body.facilityName}: ${req.body.recycledKg} kg recycled, ${req.body.residueKg} kg residue`,
    });
    await doc.save();

    res.json({ success: true, request: doc });
  }
);

export default router;

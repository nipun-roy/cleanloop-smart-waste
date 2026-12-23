import { Router } from "express";
import { z } from "zod";
import { ServiceArea } from "../../models/ServiceArea.js";
import { CollectionRequest } from "../../models/CollectionRequest.js";
import { verifyJwt } from "../../middlewares/verifyJwt.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validate } from "../../middlewares/validate.js";
import { ApiError } from "../../middlewares/errorHandler.js";

const router = Router();

const createAreaSchema = z.object({
  name: z.string().min(2).max(120),
  code: z.string().min(2).max(20),
  city: z.string().max(120).optional().default(""),
  scheduleDays: z.string().max(100).optional().default("Mon, Wed, Fri"),
  description: z.string().max(500).optional().default(""),
  isActive: z.boolean().optional().default(true),
});

const updateAreaSchema = createAreaSchema.partial();

router.get("/", async (req, res) => {
  const filter = {};
  if (req.query.active === "true") filter.isActive = true;
  if (req.query.active === "false") filter.isActive = false;

  const areas = await ServiceArea.find(filter).sort({ name: 1 }).lean();
  res.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  res.json({ success: true, areas });
});

router.post(
  "/",
  verifyJwt,
  requireRole("ADMIN"),
  validate(createAreaSchema),
  async (req, res, next) => {
    const existing = await ServiceArea.findOne({
      code: req.body.code.toUpperCase(),
    });
    if (existing) {
      return next(new ApiError(409, "A service area with this code already exists"));
    }
    const area = await ServiceArea.create(req.body);
    res.status(201).json({ success: true, area });
  }
);

router.patch(
  "/:id",
  verifyJwt,
  requireRole("ADMIN"),
  validate(updateAreaSchema),
  async (req, res, next) => {
    const area = await ServiceArea.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!area) {
      return next(new ApiError(404, "Service area not found"));
    }
    res.json({ success: true, area });
  }
);

router.delete("/:id", verifyJwt, requireRole("ADMIN"), async (req, res, next) => {
  const area = await ServiceArea.findById(req.params.id);
  if (!area) {
    return next(new ApiError(404, "Service area not found"));
  }

  const isUsed = await CollectionRequest.exists({ serviceAreaId: area._id });
  if (isUsed) {
    area.isActive = false;
    await area.save();
    return res.json({
      success: true,
      deactivated: true,
      area,
      message:
        "Service area has existing collection requests and has been deactivated instead of deleted.",
    });
  }

  await ServiceArea.findByIdAndDelete(area._id);
  res.json({ success: true, deactivated: false, message: "Service area deleted" });
});

export default router;

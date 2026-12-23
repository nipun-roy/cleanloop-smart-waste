import { Router } from "express";
import { z } from "zod";
import { WasteCategory } from "../../models/WasteCategory.js";
import { CollectionRequest } from "../../models/CollectionRequest.js";
import { verifyJwt } from "../../middlewares/verifyJwt.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validate } from "../../middlewares/validate.js";
import { ApiError } from "../../middlewares/errorHandler.js";

const router = Router();

const createCategorySchema = z.object({
  name: z.string().min(2).max(100),
  code: z.string().min(2).max(16),
  description: z.string().max(500).optional().default(""),
  ratePerKg: z.coerce.number().min(0),
  unit: z.string().max(16).optional().default("kg"),
  acceptedItems: z.array(z.string()).optional().default([]),
  imageUrl: z.string().url().optional().or(z.literal("")).default(""),
  imagePublicId: z.string().optional().default(""),
  recyclingRate: z.coerce.number().min(0).max(100).optional().default(85),
  isActive: z.boolean().optional().default(true),
});

const updateCategorySchema = createCategorySchema.partial();

router.get("/", async (req, res) => {
  const filter = {};
  if (req.query.active === "true") filter.isActive = true;
  if (req.query.active === "false") filter.isActive = false;

  const categories = await WasteCategory.find(filter).sort({ createdAt: -1 }).lean();
  res.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");
  res.json({ success: true, categories });
});

router.post(
  "/",
  verifyJwt,
  requireRole("ADMIN"),
  validate(createCategorySchema),
  async (req, res, next) => {
    const existing = await WasteCategory.findOne({
      code: req.body.code.toUpperCase(),
    });
    if (existing) {
      return next(new ApiError(409, "A category with this code already exists"));
    }

    const category = await WasteCategory.create(req.body);
    res.status(201).json({ success: true, category });
  }
);

router.patch(
  "/:id",
  verifyJwt,
  requireRole("ADMIN"),
  validate(updateCategorySchema),
  async (req, res, next) => {
    const category = await WasteCategory.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!category) {
      return next(new ApiError(404, "Waste category not found"));
    }
    res.json({ success: true, category });
  }
);

router.delete("/:id", verifyJwt, requireRole("ADMIN"), async (req, res, next) => {
  const category = await WasteCategory.findById(req.params.id);
  if (!category) {
    return next(new ApiError(404, "Waste category not found"));
  }

  const isUsed = await CollectionRequest.exists({
    "items.categoryId": category._id,
  });

  if (isUsed) {
    category.isActive = false;
    await category.save();
    return res.json({
      success: true,
      deactivated: true,
      category,
      message:
        "Category is referenced by existing collection requests and has been deactivated instead of deleted.",
    });
  }

  await WasteCategory.findByIdAndDelete(category._id);
  res.json({ success: true, deactivated: false, message: "Waste category deleted" });
});

export default router;

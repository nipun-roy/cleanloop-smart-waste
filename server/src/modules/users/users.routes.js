import { Router } from "express";
import { z } from "zod";
import { User } from "../../models/User.js";
import { verifyJwt, invalidateUserCache } from "../../middlewares/verifyJwt.js";
import { validate } from "../../middlewares/validate.js";
import { ApiError } from "../../middlewares/errorHandler.js";

const router = Router();

const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().max(30).optional(),
  address: z.string().max(250).optional(),
  image: z.string().url().optional().or(z.literal("")),
  defaultServiceAreaId: z.string().optional(),
});

router.patch(
  "/me",
  verifyJwt,
  validate(updateProfileSchema),
  async (req, res, next) => {
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: req.body },
      { new: true }
    ).lean();

    if (!user) {
      return next(new ApiError(404, "User not found"));
    }

    invalidateUserCache(req.user.id);

    res.json({
      success: true,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone || "",
        address: user.address || "",
        image: user.image || "",
        defaultServiceAreaId: user.defaultServiceAreaId || "",
      },
    });
  }
);

export default router;

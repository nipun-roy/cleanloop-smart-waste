import { Router } from "express";
import { Notification } from "../../models/Notification.js";
import { verifyJwt } from "../../middlewares/verifyJwt.js";
import { ApiError } from "../../middlewares/errorHandler.js";

const router = Router();

// GET /api/notifications — logged-in user's notifications
router.get("/", verifyJwt, async (req, res) => {
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean(),
    Notification.countDocuments({ userId: req.user.id, isRead: false }),
  ]);

  res.json({ success: true, notifications, unreadCount });
});

// PATCH /api/notifications/read-all
router.patch("/read-all", verifyJwt, async (req, res) => {
  await Notification.updateMany(
    { userId: req.user.id, isRead: false },
    { $set: { isRead: true } }
  );
  res.json({ success: true });
});

// PATCH /api/notifications/:id/read
router.patch("/:id/read", verifyJwt, async (req, res, next) => {
  const doc = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { $set: { isRead: true } },
    { new: true }
  );
  if (!doc) return next(new ApiError(404, "Notification not found"));
  res.json({ success: true, notification: doc });
});

export default router;

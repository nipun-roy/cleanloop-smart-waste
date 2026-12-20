import { Router } from "express";
import { verifyJwt } from "../../middlewares/verifyJwt.js";
import { requireRole } from "../../middlewares/requireRole.js";

const router = Router();

router.get("/me", verifyJwt, (req, res) => {
  res.json({ success: true, user: req.user });
});

router.get("/admin-check", verifyJwt, requireRole("ADMIN"), (req, res) => {
  res.json({ success: true, message: "Admin access granted", user: req.user });
});

router.get("/operator-check", verifyJwt, requireRole("OPERATOR"), (req, res) => {
  res.json({ success: true, message: "Operator access granted", user: req.user });
});

router.get("/customer-check", verifyJwt, requireRole("CUSTOMER"), (req, res) => {
  res.json({ success: true, message: "Customer access granted", user: req.user });
});

export default router;

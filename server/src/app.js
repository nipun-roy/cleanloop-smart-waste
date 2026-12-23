import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler, notFound } from "./middlewares/errorHandler.js";
import authRoutes from "./modules/auth/auth.routes.js";
import categoriesRoutes from "./modules/categories/categories.routes.js";
import areasRoutes from "./modules/areas/areas.routes.js";
import operatorsRoutes from "./modules/operators/operators.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import requestsRoutes from "./modules/requests/requests.routes.js";
import dashboardRoutes from "./modules/dashboard/dashboard.routes.js";
import uploadsRoutes from "./modules/uploads/uploads.routes.js";
import paymentsRoutes, {
  stripeWebhookHandler,
} from "./modules/payments/payments.routes.js";
import aiRoutes from "./modules/ai/ai.routes.js";
import notificationsRoutes from "./modules/notifications/notifications.routes.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(morgan("dev"));

// Stripe webhook MUST be mounted BEFORE express.json() so raw body signature verification works
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  stripeWebhookHandler
);

app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/areas", areasRoutes);
app.use("/api/operators", operatorsRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/requests", requestsRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/uploads", uploadsRoutes);
app.use("/api/payments", paymentsRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/notifications", notificationsRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;

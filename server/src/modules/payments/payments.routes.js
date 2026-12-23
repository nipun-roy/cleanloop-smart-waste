import { Router } from "express";
import Stripe from "stripe";
import { z } from "zod";
import { CollectionRequest } from "../../models/CollectionRequest.js";
import { Payment } from "../../models/Payment.js";
import { createNotification } from "../../models/Notification.js";
import { verifyJwt } from "../../middlewares/verifyJwt.js";
import { requireRole } from "../../middlewares/requireRole.js";
import { validate } from "../../middlewares/validate.js";
import { ApiError } from "../../middlewares/errorHandler.js";

const router = Router();

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY) return null;
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

const checkoutSchema = z.object({
  requestId: z.string().min(1),
});

// Mounted BEFORE express.json() in app.js with express.raw({ type: "application/json" })
export async function stripeWebhookHandler(req, res) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!stripe || !webhookSecret) {
    return res.status(503).json({ error: "Stripe webhook is not configured" });
  }

  const sig = req.headers["stripe-signature"];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const payment = await Payment.findOne({ stripeSessionId: session.id });

    if (payment && payment.status !== "PAID") {
      payment.status = "PAID";
      payment.stripePaymentIntentId = String(session.payment_intent || "");
      payment.paidAt = new Date();
      await payment.save();

      const request = await CollectionRequest.findById(payment.requestId);
      if (request) {
        request.paymentStatus = "PAID";
        if (request.status === "AWAITING_PAYMENT") {
          request.status = "PAID";
        }
        request.statusHistory.push({
          status: "PAID",
          note: `Paid $${payment.amount.toFixed(2)} via Stripe Checkout`,
        });
        await request.save();

        await createNotification({
          userId: request.customerId,
          title: "Payment Verified",
          message: `Your payment of $${payment.amount.toFixed(2)} for ${request.requestNumber} was confirmed.`,
          type: "PAYMENT_COMPLETED",
          link: `/dashboard/requests/${request.requestNumber}`,
        });
        if (request.operatorId) {
          await createNotification({
            userId: request.operatorId,
            title: "Payment Received — Ready for Recycling",
            message: `${request.requestNumber} is now PAID and ready for waste sorting & recycling.`,
            type: "PAYMENT_COMPLETED",
            link: `/operator/recycling`,
          });
        }
      }
    }
  } else if (event.type === "checkout.session.expired") {
    const session = event.data.object;
    const payment = await Payment.findOneAndUpdate(
      { stripeSessionId: session.id, status: "PENDING" },
      { $set: { status: "FAILED" } },
      { new: true }
    );
    if (payment) {
      await CollectionRequest.updateOne(
        { _id: payment.requestId, paymentStatus: "PENDING" },
        { $set: { paymentStatus: "UNPAID" } }
      );
    }
  }

  res.json({ received: true });
}

// RBAC: Only CUSTOMER (own payments) and ADMIN (all payments) can list payments
router.get("/", verifyJwt, requireRole("CUSTOMER", "ADMIN"), async (req, res) => {
  const filter = {};
  if (req.user.role === "CUSTOMER") {
    filter.customerId = req.user.id;
  }

  const payments = await Payment.find(filter)
    .populate("requestId", "requestNumber status finalFee")
    .populate("customerId", "name email")
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, payments });
});

router.post(
  "/checkout",
  verifyJwt,
  requireRole("CUSTOMER"),
  validate(checkoutSchema),
  async (req, res, next) => {
    const stripe = getStripe();
    if (!stripe) {
      return next(
        new ApiError(
          503,
          "Stripe is not configured. Set STRIPE_SECRET_KEY in server/.env"
        )
      );
    }

    const request = await CollectionRequest.findById(req.body.requestId);
    if (!request) {
      return next(new ApiError(404, "Collection request not found"));
    }
    if (String(request.customerId) !== String(req.user.id)) {
      return next(new ApiError(403, "You can only pay for your own requests"));
    }
    if (request.paymentStatus === "PAID") {
      return next(new ApiError(400, "This collection request is already paid"));
    }
    if (!["AWAITING_PAYMENT", "COMPLETED"].includes(request.status)) {
      return next(
        new ApiError(
          400,
          `Payment is only available after curbside weighing (current status: ${request.status})`
        )
      );
    }

    const payableAmount = Number(
      (request.finalFee ?? request.estimatedFee).toFixed(2)
    );
    if (payableAmount <= 0) {
      return next(new ApiError(400, "Invalid payable amount"));
    }

    const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: req.user.email,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `CycleLedger Collection ${request.requestNumber}`,
              description: `Scale-verified waste pickup at ${request.pickupAddress}`,
            },
            unit_amount: Math.round(payableAmount * 100),
          },
          quantity: 1,
        },
      ],
      metadata: {
        requestId: String(request._id),
        requestNumber: request.requestNumber,
        customerId: String(req.user.id),
      },
      success_url: `${clientUrl}/dashboard/requests/${request.requestNumber}?payment=success`,
      cancel_url: `${clientUrl}/dashboard/requests/${request.requestNumber}?payment=cancelled`,
    });

    // Reuse existing PENDING payment row for this request to avoid duplicate PENDING entries
    let payment = await Payment.findOneAndUpdate(
      { requestId: request._id, status: "PENDING" },
      {
        $set: {
          amount: payableAmount,
          stripeSessionId: session.id,
        },
      },
      { new: true }
    );

    if (!payment) {
      payment = await Payment.create({
        requestId: request._id,
        customerId: req.user.id,
        amount: payableAmount,
        currency: "usd",
        status: "PENDING",
        stripeSessionId: session.id,
      });
    }

    request.paymentStatus = "PENDING";
    await request.save();

    res.status(201).json({
      success: true,
      checkoutUrl: session.url,
      sessionId: session.id,
      payment,
    });
  }
);

export default router;

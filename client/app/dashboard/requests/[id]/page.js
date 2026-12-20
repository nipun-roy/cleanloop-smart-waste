"use client";

import { use } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ArrowLeft, CreditCard } from "lucide-react";
import { SAMPLE_REQUESTS } from "@/lib/mock-data";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

const TIMELINE_STEPS = [
  "REQUESTED",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

export default function RequestDetailsPage({ params }) {
  const { id } = use(params);
  const request =
    SAMPLE_REQUESTS.find((r) => r.id === id) || SAMPLE_REQUESTS[0];

  const currentIdx = Math.max(0, TIMELINE_STEPS.indexOf(request.status));

  const computedTotal = request.items.reduce((sum, item) => {
    const kg = item.actualKg ?? item.estimatedKg;
    return sum + kg * item.rate;
  }, 0);

  function handlePayNow() {
    toast.info(
      `Stripe Checkout for ${request.id} ($${computedTotal.toFixed(2)}) will open once the payments API is connected.`
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/requests"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>My Requests</span>
          </Link>
          <span className="text-border">/</span>
          <span className="font-mono text-base font-bold text-foreground">
            {request.id}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <StatusBadge status={request.status} />
          {request.paymentStatus === "UNPAID" && (
            <button
              type="button"
              onClick={handlePayNow}
              className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-secondary-container"
            >
              <CreditCard className="h-4 w-4" />
              <span>Pay Now (${computedTotal.toFixed(2)})</span>
            </button>
          )}
        </div>
      </div>

      {/* 7-Step Progress Timeline */}
      <section className="rounded-lg border border-border bg-card p-5">
        <h2 className="mb-4 font-heading text-sm font-bold text-foreground">
          Collection Progress Timeline
        </h2>
        <div className="grid grid-cols-2 gap-2 font-mono text-[11px] font-semibold sm:grid-cols-4 lg:grid-cols-7">
          {TIMELINE_STEPS.map((step, idx) => {
            const isCompleted = idx < currentIdx;
            const isCurrent = idx === currentIdx;
            return (
              <div
                key={step}
                className={
                  isCompleted
                    ? "rounded bg-success-container p-2 text-center text-on-success-container"
                    : isCurrent
                      ? "rounded border-2 border-warning bg-warning-container p-2 text-center text-on-warning-container"
                      : "rounded bg-surface-low p-2 text-center text-muted-foreground"
                }
              >
                {idx + 1}. {step === "AWAITING_PAYMENT" ? "AWAITING_PAY" : step}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="mb-4 font-heading text-base font-bold text-foreground">
              Weighed Waste Breakdown
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-xs font-semibold text-muted-foreground">
                    <th className="py-2">Category</th>
                    <th className="py-2">Unit Rate</th>
                    <th className="py-2">Est. Weight</th>
                    <th className="py-2">Actual Weight</th>
                    <th className="py-2 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {request.items.map((item) => {
                    const weight = item.actualKg ?? item.estimatedKg;
                    const subtotal = weight * item.rate;
                    return (
                      <tr key={item.category}>
                        <td className="py-3 font-medium text-foreground">
                          {item.category}
                        </td>
                        <td className="py-3 font-mono text-xs text-muted-foreground">
                          ${item.rate.toFixed(2)}/kg
                        </td>
                        <td className="py-3 font-mono text-xs text-muted-foreground">
                          {item.estimatedKg.toFixed(1)} kg
                        </td>
                        <td className="py-3 font-mono text-xs font-semibold text-primary">
                          {item.actualKg != null
                            ? `${item.actualKg.toFixed(1)} kg`
                            : "Pending scale"}
                        </td>
                        <td className="py-3 text-right font-mono text-xs font-semibold tabular-nums text-foreground">
                          ${subtotal.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="font-heading text-base font-bold text-foreground">
              Operator Collection Notes
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              &ldquo;{request.notes}&rdquo;
            </p>
          </section>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <section className="space-y-3 rounded-lg border border-border bg-card p-5">
            <h2 className="font-heading text-base font-bold text-foreground">
              Payment Summary
            </h2>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Estimated Fee</span>
              <span className="font-mono tabular-nums">
                ${request.estimatedFee.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-heading text-lg font-bold">
              <span>Verified Total</span>
              <span className="font-mono tabular-nums text-primary">
                ${computedTotal.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Payment Status</span>
              <StatusBadge status={request.paymentStatus} />
            </div>
            {request.paymentStatus === "UNPAID" && (
              <button
                type="button"
                onClick={handlePayNow}
                className="mt-2 w-full rounded-md bg-secondary px-4 py-2.5 text-sm font-semibold text-secondary-foreground hover:bg-secondary-container"
              >
                Proceed to Payment Gateway
              </button>
            )}
          </section>

          <section className="space-y-2 rounded-lg border border-border bg-card p-5 text-xs text-muted-foreground">
            <h2 className="font-heading text-base font-bold text-foreground">
              Pickup &amp; Operator
            </h2>
            <p>
              <strong className="text-foreground">Address:</strong>{" "}
              {request.address}
            </p>
            <p>
              <strong className="text-foreground">Service Area:</strong>{" "}
              {request.serviceArea}
            </p>
            <p>
              <strong className="text-foreground">Scheduled:</strong>{" "}
              <span className="font-mono">
                {request.preferredDate} · {request.timeSlot}
              </span>
            </p>
            <p>
              <strong className="text-foreground">Operator:</strong>{" "}
              {request.operatorName
                ? `${request.operatorName} (${request.operatorPhone})`
                : "Awaiting assignment"}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

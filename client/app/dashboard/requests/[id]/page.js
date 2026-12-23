"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, CreditCard, Loader2, XCircle } from "lucide-react";
import { apiFetch, clearApiCache } from "@/lib/api";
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
  const searchParams = useSearchParams();
  const paymentReturn = searchParams.get("payment");
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  async function loadRequest(bypassCache = false) {
    try {
      const res = await apiFetch(`/requests/${encodeURIComponent(id)}`, {
        cacheTtlMs: bypassCache ? 0 : undefined,
      });
      setRequest(res.request || null);
    } catch (err) {
      toast.error(err.message || "Failed to load collection request");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (paymentReturn === "success") {
      clearApiCache();
      toast.success("Payment completed! Updating your ledger...");
      loadRequest(true);
    } else if (paymentReturn === "cancelled") {
      clearApiCache();
      toast.info("Stripe checkout was cancelled. You can retry payment anytime.");
      loadRequest(true);
    } else {
      loadRequest(false);
    }
  }, [id, paymentReturn]);

  async function handlePayNow() {
    if (!request?._id) return;
    setPaying(true);
    try {
      const res = await apiFetch("/payments/checkout", {
        method: "POST",
        body: { requestId: request._id },
      });
      if (res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
      } else {
        toast.success("Stripe checkout session created.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to start Stripe Checkout");
    } finally {
      setPaying(false);
    }
  }

  async function handleCancel() {
    if (!request?._id) return;
    if (!window.confirm(`Cancel request ${request.requestNumber}?`)) return;
    setCancelling(true);
    try {
      const res = await apiFetch(`/requests/${request._id}/cancel`, {
        method: "PATCH",
      });
      setRequest(res.request);
      toast.success("Collection request cancelled.");
    } catch (err) {
      toast.error(err.message || "Failed to cancel request");
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Loading request details...</span>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="mx-auto max-w-2xl rounded-lg border border-border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Collection request not found.
        </p>
        <Link
          href="/dashboard/requests"
          className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          Back to My Requests
        </Link>
      </div>
    );
  }

  const currentIdx = TIMELINE_STEPS.indexOf(request.status);
  const computedTotal = (request.items || []).reduce((sum, item) => {
    const kg = item.actualKg ?? item.estimatedKg ?? 0;
    return sum + kg * Number(item.ratePerKg || 0);
  }, 0);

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
            {request.requestNumber}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={request.status} />
          {["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status) && (
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancel}
              className="inline-flex items-center gap-1.5 rounded-md border border-destructive/40 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
            >
              <XCircle className="h-3.5 w-3.5" />
              <span>{cancelling ? "Cancelling..." : "Cancel Request"}</span>
            </button>
          )}
          {request.paymentStatus !== "PAID" &&
            ["AWAITING_PAYMENT", "COMPLETED"].includes(request.status) && (
              <button
                type="button"
                disabled={paying}
                onClick={handlePayNow}
                className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-secondary-container disabled:opacity-50"
              >
                <CreditCard className="h-4 w-4" />
                <span>
                  {paying
                    ? "Redirecting..."
                    : `Pay Now ($${computedTotal.toFixed(2)})`}
                </span>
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
            const isCompleted = currentIdx >= 0 && idx < currentIdx;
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
                  {(request.items || []).map((item) => {
                    const weight = item.actualKg ?? item.estimatedKg ?? 0;
                    const subtotal = weight * Number(item.ratePerKg || 0);
                    return (
                      <tr key={item._id || item.categoryName}>
                        <td className="py-3 font-medium text-foreground">
                          {item.categoryName}
                        </td>
                        <td className="py-3 font-mono text-xs text-muted-foreground">
                          ${Number(item.ratePerKg).toFixed(2)}/kg
                        </td>
                        <td className="py-3 font-mono text-xs text-muted-foreground">
                          {Number(item.estimatedKg).toFixed(1)} kg
                        </td>
                        <td className="py-3 font-mono text-xs font-semibold text-primary">
                          {item.actualKg != null
                            ? `${Number(item.actualKg).toFixed(1)} kg`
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

          {request.rejectionReason && (
            <section className="rounded-lg border border-destructive/40 bg-destructive/5 p-5">
              <h2 className="font-heading text-base font-bold text-destructive">
                Rejection Reason
              </h2>
              <p className="mt-1 text-sm text-foreground">
                {request.rejectionReason}
              </p>
            </section>
          )}

          {request.operatorNotes && (
            <section className="rounded-lg border border-border bg-card p-5">
              <h2 className="font-heading text-base font-bold text-foreground">
                Operator Collection Notes
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                &ldquo;{request.operatorNotes}&rdquo;
              </p>
            </section>
          )}

          {request.collectionProofUrl && (
            <section className="rounded-lg border border-border bg-card p-5">
              <h2 className="mb-3 font-heading text-base font-bold text-foreground">
                Collection Proof Image
              </h2>
              <img
                src={request.collectionProofUrl}
                alt="Collection proof"
                className="max-h-64 rounded-md border border-border object-cover"
              />
            </section>
          )}

          {(request.sorting?.sortedAt ||
            (request.items || []).some((i) => i.processingStatus === "PROCESSED")) && (
            <section className="rounded-lg border border-border bg-card p-5 space-y-3">
              <h2 className="font-heading text-base font-bold text-foreground">
                Recycling Summary
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                <div className="rounded-md border border-border bg-surface-low p-3">
                  <p className="text-muted-foreground">Recycled Weight</p>
                  <p className="mt-1 font-mono text-base font-bold text-success">
                    {Number(request.sorting?.recycledKg || 0).toFixed(2)} kg
                  </p>
                </div>
                <div className="rounded-md border border-border bg-surface-low p-3">
                  <p className="text-muted-foreground">Non-Recyclable</p>
                  <p className="mt-1 font-mono text-base font-bold text-foreground">
                    {Number(request.sorting?.residueKg || 0).toFixed(2)} kg
                  </p>
                </div>
                <div className="rounded-md border border-border bg-surface-low p-3">
                  <p className="text-muted-foreground">Recycling Center</p>
                  <p className="mt-1 font-semibold text-foreground">
                    {request.sorting?.facilityName || "Certified Sorting Hub"}
                  </p>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2">Category</th>
                      <th className="py-2">Recyclable</th>
                      <th className="py-2">Non-Recyclable</th>
                      <th className="py-2">Center</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {(request.items || []).map((item) => (
                      <tr key={item._id || item.categoryName}>
                        <td className="py-2 font-medium text-foreground">
                          {item.categoryName}
                        </td>
                        <td className="py-2 font-mono text-success">
                          {item.recyclableKg != null
                            ? `${Number(item.recyclableKg).toFixed(2)} kg`
                            : "—"}
                        </td>
                        <td className="py-2 font-mono text-muted-foreground">
                          {item.nonRecyclableKg != null
                            ? `${Number(item.nonRecyclableKg).toFixed(2)} kg`
                            : "—"}
                        </td>
                        <td className="py-2 text-muted-foreground">
                          {item.recyclingCenter || request.sorting?.facilityName || "—"}
                        </td>
                        <td className="py-2">
                          <span className="rounded bg-surface-variant px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                            {item.processingStatus || "PROCESSED"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>

        <div className="space-y-6 lg:col-span-4">
          <section className="space-y-3 rounded-lg border border-border bg-card p-5">
            <h2 className="font-heading text-base font-bold text-foreground">
              Payment Summary
            </h2>
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Estimated Fee</span>
              <span className="font-mono tabular-nums">
                ${Number(request.estimatedFee || 0).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 font-heading text-lg font-bold">
              <span>{request.finalFee != null ? "Final Fee" : "Current Total"}</span>
              <span className="font-mono tabular-nums text-primary">
                ${Number(request.finalFee ?? computedTotal).toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Payment Status</span>
              <StatusBadge status={request.paymentStatus} />
            </div>
            {request.paymentStatus !== "PAID" &&
              ["AWAITING_PAYMENT", "COMPLETED"].includes(request.status) && (
                <button
                  type="button"
                  disabled={paying}
                  onClick={handlePayNow}
                  className="mt-2 w-full rounded-md bg-secondary px-4 py-2.5 text-sm font-semibold text-secondary-foreground hover:bg-secondary-container disabled:opacity-50"
                >
                  {paying ? "Redirecting to Stripe..." : "Proceed to Payment Gateway"}
                </button>
              )}
          </section>

          <section className="space-y-2 rounded-lg border border-border bg-card p-5 text-xs text-muted-foreground">
            <h2 className="font-heading text-base font-bold text-foreground">
              Pickup &amp; Operator
            </h2>
            <p>
              <strong className="text-foreground">Address:</strong>{" "}
              {request.pickupAddress}
            </p>
            <p>
              <strong className="text-foreground">Service Area:</strong>{" "}
              {request.serviceAreaId?.name || "—"}
            </p>
            <p>
              <strong className="text-foreground">Scheduled:</strong>{" "}
              <span className="font-mono">
                {request.preferredDate} · {request.timeSlot}
              </span>
            </p>
            <p>
              <strong className="text-foreground">Operator:</strong>{" "}
              {request.operatorId?.name
                ? `${request.operatorId.name} (${request.operatorId.phone || "On duty"})`
                : "Awaiting assignment"}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

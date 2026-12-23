"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  CalendarCheck,
  Loader2,
  PackageCheck,
  Scale,
  Upload,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

const TIME_SLOTS = [
  "Morning (08:00 - 12:00)",
  "Afternoon (13:00 - 17:00)",
  "Evening (17:00 - 20:00)",
];

export default function OperatorRequestDetailPage({ params }) {
  const { id } = use(params);
  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);

  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTimeSlot, setScheduledTimeSlot] = useState(TIME_SLOTS[0]);
  const [scheduling, setScheduling] = useState(false);

  const [weights, setWeights] = useState({});
  const [operatorNotes, setOperatorNotes] = useState("");
  const [proofUrl, setProofUrl] = useState("");
  const [proofPublicId, setProofPublicId] = useState("");
  const [uploadingProof, setUploadingProof] = useState(false);
  const [collecting, setCollecting] = useState(false);

  async function loadRequest() {
    setLoading(true);
    try {
      const res = await apiFetch(`/requests/${encodeURIComponent(id)}`, {
        cacheTtlMs: 0,
      });
      const req = res.request;
      setRequest(req);
      setScheduledDate(req.scheduledDate || req.preferredDate || "");
      setScheduledTimeSlot(req.scheduledTimeSlot || req.timeSlot || TIME_SLOTS[0]);
      setOperatorNotes(req.operatorNotes || "");
      setProofUrl(req.collectionProofUrl || "");
      const initialWeights = {};
      for (const item of req.items || []) {
        initialWeights[String(item.categoryId)] = String(
          item.actualKg ?? item.estimatedKg ?? ""
        );
      }
      setWeights(initialWeights);
    } catch (err) {
      toast.error(err.message || "Failed to load request");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRequest();
  }, [id]);

  async function handleConfirmSchedule(e) {
    e.preventDefault();
    if (!request) return;
    setScheduling(true);
    try {
      const res = await apiFetch(`/requests/${request._id}/schedule`, {
        method: "PATCH",
        body: { scheduledDate, scheduledTimeSlot },
      });
      setRequest(res.request);
      toast.success("Pickup schedule confirmed! Status is now SCHEDULED.");
    } catch (err) {
      toast.error(err.message || "Failed to confirm schedule");
    } finally {
      setScheduling(false);
    }
  }

  async function handleProofUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    setUploadingProof(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await apiFetch("/uploads/image", {
        method: "POST",
        body: formData,
      });
      setProofUrl(res.image?.url || "");
      setProofPublicId(res.image?.publicId || "");
      toast.success("Collection proof image uploaded");
    } catch (err) {
      toast.error(err.message || "Failed to upload proof image");
    } finally {
      setUploadingProof(false);
    }
  }

  async function handleRecordCollection(e) {
    e.preventDefault();
    if (!request) return;
    setCollecting(true);
    try {
      const itemsPayload = (request.items || []).map((item) => ({
        categoryId: String(item.categoryId),
        actualKg: Number(weights[String(item.categoryId)] || item.estimatedKg),
      }));

      const res = await apiFetch(`/requests/${request._id}/collect`, {
        method: "PATCH",
        body: {
          items: itemsPayload,
          operatorNotes: operatorNotes.trim(),
          collectionProofUrl: proofUrl,
          collectionProofPublicId: proofPublicId,
        },
      });
      setRequest(res.request);
      toast.success(
        `Collection recorded! Final fee $${Number(res.request?.finalFee || 0).toFixed(2)} sent to customer.`
      );
    } catch (err) {
      toast.error(err.message || "Failed to record collection");
    } finally {
      setCollecting(false);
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
        <p className="text-sm text-muted-foreground">Request not found.</p>
        <Link
          href="/operator/requests"
          className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
        >
          Back to Assigned Requests
        </Link>
      </div>
    );
  }

  const previewFinalFee = (request.items || []).reduce((sum, item) => {
    const kg = Number(weights[String(item.categoryId)] || 0);
    return sum + kg * Number(item.ratePerKg || 0);
  }, 0);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/operator/requests"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Assigned Requests</span>
          </Link>
          <span className="text-border">/</span>
          <span className="font-mono text-base font-bold text-foreground">
            {request.requestNumber}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={request.status} />
          <StatusBadge status={request.paymentStatus} />
        </div>
      </div>

      {/* Step 1: Request Info */}
      <section className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-card p-5 md:grid-cols-2">
        <div className="space-y-1.5 text-xs">
          <h2 className="font-heading text-sm font-bold text-foreground">
            Customer &amp; Pickup Information
          </h2>
          <p>
            <strong className="text-foreground">Customer:</strong>{" "}
            {request.customerId?.name || "—"} ({request.customerId?.phone || "No phone"})
          </p>
          <p>
            <strong className="text-foreground">Address:</strong>{" "}
            {request.pickupAddress}
          </p>
          <p>
            <strong className="text-foreground">Service Area:</strong>{" "}
            {request.serviceAreaId?.name || "—"}
          </p>
          <p>
            <strong className="text-foreground">Preferred Window:</strong>{" "}
            <span className="font-mono">
              {request.preferredDate} · {request.timeSlot}
            </span>
          </p>
        </div>
        <div className="space-y-1.5 text-xs">
          <h2 className="font-heading text-sm font-bold text-foreground">
            Selected Categories &amp; Estimate
          </h2>
          {(request.items || []).map((item) => (
            <div
              key={item._id || item.categoryId}
              className="flex justify-between border-b border-border/60 py-1"
            >
              <span>
                {item.categoryName} (${Number(item.ratePerKg).toFixed(2)}/kg)
              </span>
              <span className="font-mono">
                Est: {Number(item.estimatedKg).toFixed(1)} kg
              </span>
            </div>
          ))}
          <p className="pt-1 font-mono font-semibold text-primary">
            Estimated Fee: ${Number(request.estimatedFee || 0).toFixed(2)}
          </p>
        </div>
      </section>

      {/* Step 2: Confirm Pickup Schedule */}
      {["APPROVED", "SCHEDULED"].includes(request.status) && (
        <form
          onSubmit={handleConfirmSchedule}
          className="space-y-4 rounded-lg border border-border bg-card p-5"
        >
          <div className="flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-base font-bold text-foreground">
              Step 2: Confirm Pickup Schedule
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Confirmed Pickup Date
              </span>
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Pickup Time Slot
              </span>
              <select
                value={scheduledTimeSlot}
                onChange={(e) => setScheduledTimeSlot(e.target.value)}
                className="h-10 rounded-md border border-border bg-background px-3 text-sm"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={scheduling}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-container disabled:opacity-50"
            >
              {scheduling && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>
                {request.status === "SCHEDULED"
                  ? "Update Schedule"
                  : "Confirm Schedule (Mark SCHEDULED)"}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Step 3: Record Waste Collection */}
      {["APPROVED", "SCHEDULED", "COLLECTED"].includes(request.status) && (
        <form
          onSubmit={handleRecordCollection}
          className="space-y-4 rounded-lg border border-border bg-card p-5"
        >
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-primary" />
            <h2 className="font-heading text-base font-bold text-foreground">
              Step 3: Record Actual Collected Weight &amp; Final Fee
            </h2>
          </div>

          <div className="space-y-3">
            {(request.items || []).map((item) => {
              const cid = String(item.categoryId);
              return (
                <div
                  key={cid}
                  className="grid grid-cols-1 items-center gap-3 rounded-md border border-border bg-surface-low p-3 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5">
                    <p className="text-sm font-semibold text-foreground">
                      {item.categoryName}
                    </p>
                    <p className="font-mono text-xs text-muted-foreground">
                      Saved Rate: ${Number(item.ratePerKg).toFixed(2)}/kg · Est:{" "}
                      {Number(item.estimatedKg).toFixed(1)} kg
                    </p>
                  </div>
                  <label className="flex flex-col gap-1 sm:col-span-4">
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      Actual Weight (kg)
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      value={weights[cid] ?? ""}
                      onChange={(e) =>
                        setWeights((prev) => ({ ...prev, [cid]: e.target.value }))
                      }
                      className="h-9 rounded-md border border-border bg-background px-3 font-mono text-sm"
                    />
                  </label>
                  <div className="text-right font-mono text-xs font-bold text-primary sm:col-span-3">
                    $
                    {(
                      (Number(weights[cid]) || 0) * Number(item.ratePerKg || 0)
                    ).toFixed(2)}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Collection Notes (optional)
              </span>
              <textarea
                rows={3}
                value={operatorNotes}
                onChange={(e) => setOperatorNotes(e.target.value)}
                placeholder="Notes on curbside condition, contamination, or bin count..."
                className="rounded-md border border-border bg-background p-3 text-sm"
              />
            </label>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Collection Proof Image (optional)
              </span>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-surface-low p-4 text-xs font-semibold text-muted-foreground hover:border-primary hover:text-primary">
                {uploadingProof ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                <span>
                  {uploadingProof
                    ? "Uploading to Cloudinary..."
                    : proofUrl
                      ? "Change Proof Photo"
                      : "Upload Proof Photo"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProofUpload}
                  className="hidden"
                />
              </label>
              {proofUrl && (
                <img
                  src={proofUrl}
                  alt="Proof preview"
                  className="mt-1 h-24 w-40 rounded border border-border object-cover"
                />
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="font-mono text-sm font-bold text-foreground">
              Calculated Final Fee:{" "}
              <span className="text-primary">${previewFinalFee.toFixed(2)}</span>
            </p>
            <button
              type="submit"
              disabled={collecting || uploadingProof}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-container disabled:opacity-50"
            >
              {collecting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Save Collection &amp; Generate Invoice</span>
            </button>
          </div>
        </form>
      )}

      {request.status === "PAID" && (
        <div className="flex items-center justify-between rounded-lg border border-success/40 bg-success-container/30 p-5">
          <div>
            <h2 className="font-heading text-base font-bold text-foreground">
              Payment Verified — Ready for Sorting &amp; Recycling
            </h2>
            <p className="text-xs text-muted-foreground">
              Record recyclable and non-recyclable quantities to complete this
              request.
            </p>
          </div>
          <Link
            href="/operator/recycling"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-container"
          >
            <PackageCheck className="h-4 w-4" />
            <span>Open Recycling Page</span>
          </Link>
        </div>
      )}
    </div>
  );
}

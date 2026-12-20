"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Scale } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function OperatorScheduleCollectPage() {
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [actualWeights, setActualWeights] = useState({});
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function loadScheduled() {
    setLoading(true);
    try {
      const res = await apiFetch("/requests?status=SCHEDULED");
      const list = res.requests || [];
      setRequests(list);
      if (list[0]) {
        selectRequest(list[0]);
      } else {
        setSelectedId("");
      }
    } catch (err) {
      toast.error(err.message || "Failed to load scheduled pickups");
    } finally {
      setLoading(false);
    }
  }

  function selectRequest(req) {
    setSelectedId(req._id);
    const map = {};
    for (const item of req.items || []) {
      map[String(item.categoryId)] = String(item.actualKg ?? item.estimatedKg);
    }
    setActualWeights(map);
    setNote(req.operatorNotes || "");
  }

  useEffect(() => {
    loadScheduled();
  }, []);

  const target = requests.find((r) => r._id === selectedId);
  const computedFee = target
    ? (target.items || []).reduce((sum, item) => {
        const kg = Number(actualWeights[String(item.categoryId)]) || 0;
        return sum + kg * Number(item.ratePerKg || 0);
      }, 0)
    : 0;

  async function handleRecordCollection(e) {
    e.preventDefault();
    if (!target) return;

    setSubmitting(true);
    try {
      const items = (target.items || []).map((item) => ({
        categoryId: String(item.categoryId),
        actualKg: Number(actualWeights[String(item.categoryId)]) || item.estimatedKg,
      }));

      await apiFetch(`/requests/${target._id}/collect`, {
        method: "PATCH",
        body: { items, operatorNotes: note },
      });

      toast.success(
        `Scale weights recorded for ${target.requestNumber}. Invoice sent ($${computedFee.toFixed(2)}).`
      );
      await loadScheduled();
    } catch (err) {
      toast.error(err.message || "Failed to record collection");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Schedule &amp; Curbside Collection
        </h1>
        <p className="text-sm text-muted-foreground">
          Record scale-verified kilograms on site to generate the customer&apos;s
          final invoice.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading scheduled pickups...</span>
        </div>
      ) : !target ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No SCHEDULED pickups waiting for curbside weighing right now.
        </div>
      ) : (
        <form
          onSubmit={handleRecordCollection}
          className="space-y-5 rounded-lg border border-border bg-card p-6"
        >
          {requests.length > 1 && (
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Select Scheduled Pickup
              </span>
              <select
                value={selectedId}
                onChange={(e) => {
                  const found = requests.find((r) => r._id === e.target.value);
                  if (found) selectRequest(found);
                }}
                className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground"
              >
                {requests.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.requestNumber} — {r.pickupAddress}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <p className="font-mono text-xs font-semibold text-primary">
                {target.requestNumber}
              </p>
              <h2 className="font-heading text-lg font-bold text-foreground">
                {target.customerId?.name || "Customer"} — {target.pickupAddress}
              </h2>
            </div>
            <StatusBadge status={target.status} />
          </div>

          <div className="space-y-4">
            {(target.items || []).map((item) => (
              <div
                key={String(item.categoryId)}
                className="grid grid-cols-1 gap-4 rounded-md border border-border bg-surface-low p-4 sm:grid-cols-2"
              >
                <div>
                  <p className="text-xs font-semibold text-muted-foreground">
                    CATEGORY &amp; RATE
                  </p>
                  <p className="mt-1 font-heading text-sm font-bold text-foreground">
                    {item.categoryName}
                  </p>
                  <p className="font-mono text-xs text-primary">
                    ${Number(item.ratePerKg).toFixed(2)}/kg · Est.{" "}
                    {Number(item.estimatedKg).toFixed(1)} kg
                  </p>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-foreground">
                    Actual Scale Weight (kg)
                  </span>
                  <div className="relative">
                    <Scale className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-primary" />
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      value={actualWeights[String(item.categoryId)] ?? ""}
                      onChange={(e) =>
                        setActualWeights((prev) => ({
                          ...prev,
                          [String(item.categoryId)]: e.target.value,
                        }))
                      }
                      className="h-10 w-full rounded-md border border-border bg-card pr-3 pl-9 font-mono text-sm tabular-nums text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                </label>
              </div>
            ))}

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Operator Collection Notes
              </span>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Notes on material condition or curbside pickup..."
                className="rounded-md border border-border bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
            <div>
              <p className="text-xs text-muted-foreground">Computed Final Fee</p>
              <p className="font-mono text-xl font-bold tabular-nums text-primary">
                ${computedFee.toFixed(2)}
              </p>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-container disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              <span>
                {submitting
                  ? "Saving..."
                  : "Mark Collected & Send Invoice"}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

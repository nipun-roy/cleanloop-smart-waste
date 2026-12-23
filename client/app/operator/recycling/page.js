"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2, Loader2, PackageCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

const RECYCLING_CENTERS = [
  "Northside Certified Sorting Hub",
  "Metro Green Recovery Plant",
  "Riverside E-Waste & Polymer Facility",
  "Downtown Municipal Material Center",
];

export default function OperatorRecyclingPage() {
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [itemEntries, setItemEntries] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function loadSortable() {
    setLoading(true);
    try {
      const res = await apiFetch("/requests", { cacheTtlMs: 0 });
      const list = (res.requests || []).filter(
        (r) => r.status === "PAID" && r.paymentStatus === "PAID"
      );
      setRequests(list);
      if (list[0]) {
        selectRequest(list[0]);
      } else {
        setSelectedId("");
        setItemEntries({});
      }
    } catch (err) {
      toast.error(err.message || "Failed to load recycling queue");
    } finally {
      setLoading(false);
    }
  }

  function selectRequest(req) {
    setSelectedId(req._id);
    const next = {};
    for (const item of req.items || []) {
      const actual = Number(item.actualKg ?? item.estimatedKg ?? 0);
      const defaultRecyclable =
        item.recyclableKg != null
          ? Number(item.recyclableKg)
          : Number((actual * 0.8).toFixed(2));
      const defaultNonRecyclable =
        item.nonRecyclableKg != null
          ? Number(item.nonRecyclableKg)
          : Number((actual - defaultRecyclable).toFixed(2));

      next[String(item.categoryId)] = {
        recyclableKg: String(defaultRecyclable),
        nonRecyclableKg: String(defaultNonRecyclable),
        recyclingCenter: item.recyclingCenter || RECYCLING_CENTERS[0],
        processingNotes: item.processingNotes || "",
        processingStatus: item.processingStatus || "PROCESSED",
      };
    }
    setItemEntries(next);
  }

  useEffect(() => {
    loadSortable();
  }, []);

  const target = requests.find((r) => r._id === selectedId);

  function updateEntry(categoryId, field, value) {
    setItemEntries((prev) => ({
      ...prev,
      [categoryId]: {
        ...(prev[categoryId] || {}),
        [field]: value,
      },
    }));
  }

  async function handleSubmit(e, markCompleted) {
    e.preventDefault();
    if (!target) return;

    const payloadItems = [];
    for (const item of target.items || []) {
      const cid = String(item.categoryId);
      const entry = itemEntries[cid] || {};
      const actual = Number(item.actualKg ?? item.estimatedKg ?? 0);
      const rec = Number(entry.recyclableKg || 0);
      const nonRec = Number(entry.nonRecyclableKg || 0);

      if (Math.abs(rec + nonRec - actual) > 0.05) {
        toast.error(
          `${item.categoryName}: Recyclable (${rec} kg) + Non-Recyclable (${nonRec} kg) must equal Actual Weight (${actual.toFixed(2)} kg)`
        );
        return;
      }

      payloadItems.push({
        categoryId: cid,
        recyclableKg: rec,
        nonRecyclableKg: nonRec,
        recyclingCenter: entry.recyclingCenter || "",
        processingNotes: entry.processingNotes || "",
        processingStatus: markCompleted
          ? "PROCESSED"
          : entry.processingStatus || "PENDING",
      });
    }

    setSubmitting(true);
    try {
      const res = await apiFetch(`/requests/${target._id}/sort`, {
        method: "PATCH",
        body: {
          items: payloadItems,
          markCompleted,
        },
      });
      if (res.request?.status === "COMPLETED") {
        toast.success(
          `Recycling verified for ${target.requestNumber}. Marked COMPLETED!`
        );
      } else {
        toast.success(`Recycling progress saved for ${target.requestNumber}.`);
      }
      await loadSortable();
    } catch (err) {
      toast.error(err.message || "Failed to save recycling record");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Waste Sorting &amp; Recycling
        </h1>
        <p className="text-sm text-muted-foreground">
          Record recyclable and non-recyclable weights for each waste category
          of PAID requests. Recyclable + Non-Recyclable must equal Actual
          Collected Weight.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading recycling queue...</span>
        </div>
      ) : !target ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No PAID collection requests waiting for recycling right now.
        </div>
      ) : (
        <form
          onSubmit={(e) => handleSubmit(e, true)}
          className="space-y-5 rounded-lg border border-border bg-card p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-muted-foreground">
                Select Paid Request
              </span>
              <select
                value={selectedId}
                onChange={(e) => {
                  const found = requests.find((r) => r._id === e.target.value);
                  if (found) selectRequest(found);
                }}
                className="h-9 rounded-md border border-border bg-background px-3 font-mono text-xs text-foreground"
              >
                {requests.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.requestNumber} — {r.pickupAddress}
                  </option>
                ))}
              </select>
            </label>
            <StatusBadge status={target.status} />
          </div>

          <div className="space-y-4">
            {(target.items || []).map((item) => {
              const cid = String(item.categoryId);
              const entry = itemEntries[cid] || {};
              const actual = Number(item.actualKg ?? item.estimatedKg ?? 0);
              const rec = Number(entry.recyclableKg || 0);
              const nonRec = Number(entry.nonRecyclableKg || 0);
              const diff = Math.abs(rec + nonRec - actual);
              const valid = diff <= 0.05;

              return (
                <div
                  key={cid}
                  className="space-y-3 rounded-lg border border-border bg-surface-low p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-heading text-sm font-bold text-foreground">
                        {item.categoryName}
                      </h3>
                      <p className="font-mono text-xs text-muted-foreground">
                        Actual Collected Weight:{" "}
                        <strong className="text-foreground">
                          {actual.toFixed(2)} kg
                        </strong>
                      </p>
                    </div>
                    <span
                      className={
                        valid
                          ? "inline-flex items-center gap-1 rounded bg-success-container px-2 py-0.5 font-mono text-[11px] font-semibold text-on-success-container"
                          : "inline-flex items-center gap-1 rounded bg-destructive/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-destructive"
                      }
                    >
                      {valid ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <AlertCircle className="h-3 w-3" />
                      )}
                      {valid
                        ? "Weight Balanced"
                        : `Sum ${(rec + nonRec).toFixed(2)} ≠ ${actual.toFixed(2)} kg`}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-semibold text-foreground">
                        Recyclable (kg)
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={entry.recyclableKg ?? ""}
                        onChange={(e) =>
                          updateEntry(cid, "recyclableKg", e.target.value)
                        }
                        className="h-9 rounded-md border border-border bg-background px-3 font-mono text-sm"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-semibold text-foreground">
                        Non-Recyclable (kg)
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={entry.nonRecyclableKg ?? ""}
                        onChange={(e) =>
                          updateEntry(cid, "nonRecyclableKg", e.target.value)
                        }
                        className="h-9 rounded-md border border-border bg-background px-3 font-mono text-sm"
                      />
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-semibold text-foreground">
                        Recycling Center
                      </span>
                      <select
                        value={entry.recyclingCenter || RECYCLING_CENTERS[0]}
                        onChange={(e) =>
                          updateEntry(cid, "recyclingCenter", e.target.value)
                        }
                        className="h-9 rounded-md border border-border bg-background px-2 text-xs"
                      >
                        {RECYCLING_CENTERS.map((center) => (
                          <option key={center} value={center}>
                            {center}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1">
                      <span className="text-[11px] font-semibold text-foreground">
                        Processing Status
                      </span>
                      <select
                        value={entry.processingStatus || "PROCESSED"}
                        onChange={(e) =>
                          updateEntry(cid, "processingStatus", e.target.value)
                        }
                        className="h-9 rounded-md border border-border bg-background px-2 font-mono text-xs"
                      >
                        <option value="PENDING">PENDING</option>
                        <option value="PROCESSED">PROCESSED</option>
                      </select>
                    </label>
                  </div>

                  <label className="flex flex-col gap-1">
                    <span className="text-[11px] font-semibold text-foreground">
                      Processing Notes (optional)
                    </span>
                    <input
                      type="text"
                      value={entry.processingNotes || ""}
                      onChange={(e) =>
                        updateEntry(cid, "processingNotes", e.target.value)
                      }
                      placeholder="Contamination notes, baling details..."
                      className="h-9 rounded-md border border-border bg-background px-3 text-xs"
                    />
                  </label>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
            <button
              type="button"
              disabled={submitting}
              onClick={(e) => handleSubmit(e, false)}
              className="rounded-md border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:opacity-50"
            >
              Save Progress
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-container disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PackageCheck className="h-4 w-4" />
              )}
              <span>
                {submitting ? "Completing..." : "Mark All Processed & Complete"}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

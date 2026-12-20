"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, PackageCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function OperatorSortingPage() {
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [recycledKg, setRecycledKg] = useState("0");
  const [residueKg, setResidueKg] = useState("0");
  const [facilityName, setFacilityName] = useState(
    "Northside Certified Sorting Hub"
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function loadSortable() {
    setLoading(true);
    try {
      const res = await apiFetch("/requests");
      const list = (res.requests || []).filter(
        (r) => r.status === "PAID" && r.paymentStatus === "PAID"
      );
      setRequests(list);
      if (list[0]) {
        selectRequest(list[0]);
      } else {
        setSelectedId("");
      }
    } catch (err) {
      toast.error(err.message || "Failed to load sorting queue");
    } finally {
      setLoading(false);
    }
  }

  function selectRequest(req) {
    setSelectedId(req._id);
    const totalKg = (req.items || []).reduce(
      (s, i) => s + Number(i.actualKg ?? i.estimatedKg ?? 0),
      0
    );
    setRecycledKg((totalKg * 0.85).toFixed(1));
    setResidueKg((totalKg * 0.15).toFixed(1));
  }

  useEffect(() => {
    loadSortable();
  }, []);

  const target = requests.find((r) => r._id === selectedId);
  const total = (Number(recycledKg) || 0) + (Number(residueKg) || 0);
  const ratio =
    total > 0 ? (((Number(recycledKg) || 0) / total) * 100).toFixed(1) : "0.0";

  async function handleComplete(e) {
    e.preventDefault();
    if (!target) return;

    setSubmitting(true);
    try {
      await apiFetch(`/requests/${target._id}/sort`, {
        method: "PATCH",
        body: {
          recycledKg: Number(recycledKg) || 0,
          residueKg: Number(residueKg) || 0,
          facilityName: facilityName.trim(),
        },
      });
      toast.success(
        `Sorting logged for ${target.requestNumber} (${ratio}% recycled). Marked COMPLETED.`
      );
      await loadSortable();
    } catch (err) {
      toast.error(err.message || "Failed to log sorting");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Sorting &amp; Recycling Verification
        </h1>
        <p className="text-sm text-muted-foreground">
          Log facility recovery weights for collected/paid requests to close out
          the ledger.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading sorting queue...</span>
        </div>
      ) : !target ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No PAID batches waiting for sorting right now. Requests appear here
          once the customer settles their invoice.
        </div>
      ) : (
        <form
          onSubmit={handleComplete}
          className="space-y-5 rounded-lg border border-border bg-card p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-muted-foreground">
                Batch Request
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
                    {r.requestNumber} — {r.pickupAddress} ({r.status})
                  </option>
                ))}
              </select>
            </label>
            <StatusBadge status={target.status} />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Recycled Material (kg)
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                required
                value={recycledKg}
                onChange={(e) => setRecycledKg(e.target.value)}
                className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm tabular-nums text-foreground focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Non-Recyclable Residue (kg)
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                required
                value={residueKg}
                onChange={(e) => setResidueKg(e.target.value)}
                className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm tabular-nums text-foreground focus:border-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="text-xs font-semibold text-foreground">
                Sorting Facility
              </span>
              <input
                type="text"
                required
                value={facilityName}
                onChange={(e) => setFacilityName(e.target.value)}
                className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="rounded-md border border-border bg-surface-low p-4">
            <div className="mb-2 flex justify-between text-xs font-semibold">
              <span>Diversion Rate</span>
              <span className="font-mono text-success">{ratio}% Recycled</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded bg-card">
              <div
                className="h-full bg-success"
                style={{ width: `${Math.min(100, Number(ratio))}%` }}
              />
            </div>
          </div>

          <div className="flex justify-end">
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
                {submitting ? "Completing..." : "Complete & Certify Batch"}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

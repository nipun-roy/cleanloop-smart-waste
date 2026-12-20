"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, RotateCcw } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  async function loadAll() {
    setLoading(true);
    try {
      const [reqRes, opRes] = await Promise.all([
        apiFetch("/requests"),
        apiFetch("/operators"),
      ]);
      setRequests(reqRes.requests || []);
      setOperators((opRes.operators || []).filter((o) => o.isActive !== false));
    } catch (err) {
      toast.error(err.message || "Failed to load collection requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleReview(reqId, decision) {
    setBusyId(reqId);
    try {
      await apiFetch(`/requests/${reqId}/review`, {
        method: "PATCH",
        body: { decision },
      });
      toast.success(`Request marked ${decision}.`);
      await loadAll();
    } catch (err) {
      toast.error(err.message || "Failed to update request");
    } finally {
      setBusyId("");
    }
  }

  async function handleAssign(reqId, operatorId) {
    setBusyId(reqId);
    try {
      const res = await apiFetch(`/requests/${reqId}/assign`, {
        method: "PATCH",
        body: { operatorId: operatorId || "" },
      });
      if (res.unassigned) {
        toast.success("Operator unassigned. Status reverted to APPROVED.");
      } else if (res.reassigned) {
        toast.success("Operator reassigned successfully.");
      } else {
        toast.success("Operator assigned and pickup SCHEDULED.");
      }
      await loadAll();
    } catch (err) {
      toast.error(err.message || "Failed to update operator assignment");
    } finally {
      setBusyId("");
    }
  }

  async function handleUndo(reqId) {
    setBusyId(reqId);
    try {
      const res = await apiFetch(`/requests/${reqId}/undo`, {
        method: "PATCH",
      });
      toast.success(`Reverted status to ${res.request?.status || "previous step"}.`);
      await loadAll();
    } catch (err) {
      toast.error(err.message || "Failed to undo status change");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Manage Collection Requests
        </h1>
        <p className="text-sm text-muted-foreground">
          Approve or reject incoming requests, assign or reassign field
          operators, and undo pre-collection changes if needed.
        </p>
      </div>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading requests...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                  <th className="px-5 py-3">Request ID</th>
                  <th className="px-5 py-3">Customer &amp; Area</th>
                  <th className="px-5 py-3">Operator</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Fee</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.map((req) => {
                  const isBusy = busyId === req._id;
                  const canAssign = [
                    "REQUESTED",
                    "APPROVED",
                    "SCHEDULED",
                  ].includes(req.status);
                  const canUndo = [
                    "APPROVED",
                    "REJECTED",
                    "SCHEDULED",
                    "CANCELLED",
                  ].includes(req.status);

                  return (
                    <tr key={req._id} className="hover:bg-surface-low/60">
                      <td className="px-5 py-3 font-mono text-xs font-semibold">
                        {req.requestNumber}
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-foreground">
                          {req.customerId?.name || "Customer"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {req.serviceAreaId?.name || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-xs">
                        {canAssign ? (
                          <select
                            disabled={isBusy}
                            value={req.operatorId?._id || ""}
                            onChange={(e) =>
                              handleAssign(req._id, e.target.value)
                            }
                            className="rounded border border-border bg-background px-2 py-1 text-xs text-foreground focus:border-primary focus:outline-none disabled:opacity-50"
                          >
                            <option value="">Unassigned</option>
                            {operators.map((op) => (
                              <option
                                key={op.id || op._id}
                                value={op.id || op._id}
                              >
                                {op.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span>{req.operatorId?.name || "—"}</span>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums">
                        $
                        {Number(req.finalFee ?? req.estimatedFee ?? 0).toFixed(
                          2
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {req.status === "REQUESTED" && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleReview(req._id, "APPROVED")}
                                className="rounded bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary-container disabled:opacity-50"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleReview(req._id, "REJECTED")}
                                className="rounded border border-destructive/40 px-2.5 py-1 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {canUndo && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleUndo(req._id)}
                              title="Undo last status change"
                              className="inline-flex items-center gap-1 rounded border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:opacity-50"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>Undo</span>
                            </button>
                          )}
                          {req.status !== "REQUESTED" && !canUndo && (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {requests.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-sm text-muted-foreground"
                    >
                      No collection requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

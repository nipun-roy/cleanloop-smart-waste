"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);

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
    try {
      await apiFetch(`/requests/${reqId}/review`, {
        method: "PATCH",
        body: { decision },
      });
      toast.success(`Request marked ${decision}.`);
      await loadAll();
    } catch (err) {
      toast.error(err.message || "Failed to update request");
    }
  }

  async function handleAssign(reqId, operatorId) {
    if (!operatorId) return;
    try {
      await apiFetch(`/requests/${reqId}/assign`, {
        method: "PATCH",
        body: { operatorId },
      });
      toast.success("Operator assigned and pickup SCHEDULED.");
      await loadAll();
    } catch (err) {
      toast.error(err.message || "Failed to assign operator");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Manage Collection Requests
        </h1>
        <p className="text-sm text-muted-foreground">
          Approve or reject incoming requests and assign field operators by
          service area.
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
                {requests.map((req) => (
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
                      {req.operatorId?.name ? (
                        <span>{req.operatorId.name}</span>
                      ) : ["APPROVED", "REQUESTED"].includes(req.status) ? (
                        <select
                          defaultValue=""
                          onChange={(e) => handleAssign(req._id, e.target.value)}
                          className="rounded border border-border bg-background px-2 py-1 text-xs text-foreground"
                        >
                          <option value="">Assign operator...</option>
                          {operators.map((op) => (
                            <option key={op.id || op._id} value={op.id || op._id}>
                              {op.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums">
                      ${Number(req.finalFee ?? req.estimatedFee ?? 0).toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {req.status === "REQUESTED" ? (
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleReview(req._id, "APPROVED")}
                            className="rounded bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary-container"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReview(req._id, "REJECTED")}
                            className="rounded border border-destructive/40 px-2.5 py-1 text-xs font-semibold text-destructive hover:bg-destructive/10"
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))}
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

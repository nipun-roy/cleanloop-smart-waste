"use client";

import { useState } from "react";
import { toast } from "sonner";
import { SAMPLE_OPERATORS, SAMPLE_REQUESTS } from "@/lib/mock-data";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState(SAMPLE_REQUESTS);

  function updateStatus(id, nextStatus) {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: nextStatus } : r))
    );
    toast.success(`${id} updated to ${nextStatus}.`);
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
                <tr key={req.id} className="hover:bg-surface-low/60">
                  <td className="px-5 py-3 font-mono text-xs font-semibold">
                    {req.id}
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-foreground">{req.customerName}</p>
                    <p className="text-xs text-muted-foreground">{req.serviceArea}</p>
                  </td>
                  <td className="px-5 py-3 text-xs">
                    {req.operatorName || (
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          if (!e.target.value) return;
                          setRequests((prev) =>
                            prev.map((r) =>
                              r.id === req.id
                                ? {
                                    ...r,
                                    operatorName: e.target.value,
                                    status: "SCHEDULED",
                                  }
                                : r
                            )
                          );
                          toast.success(`Assigned ${e.target.value} to ${req.id}.`);
                        }}
                        className="rounded border border-border bg-background px-2 py-1 text-xs text-foreground"
                      >
                        <option value="">Assign operator...</option>
                        {SAMPLE_OPERATORS.map((op) => (
                          <option key={op.id} value={op.name}>
                            {op.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums">
                    ${(req.finalFee ?? req.estimatedFee).toFixed(2)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {req.status === "REQUESTED" ? (
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateStatus(req.id, "APPROVED")}
                          className="rounded bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary-container"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus(req.id, "REJECTED")}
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
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

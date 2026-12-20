"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function OperatorRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/requests")
      .then((res) => setRequests(res.requests || []))
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Assigned Requests
        </h1>
        <p className="text-sm text-muted-foreground">
          All collection requests assigned to your service area route.
        </p>
      </div>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading assigned requests...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                  <th className="px-5 py-3">Request ID</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Service Area</th>
                  <th className="px-5 py-3">Schedule</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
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
                        {req.pickupAddress}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {req.serviceAreaId?.name || "—"}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {req.preferredDate} · {req.timeSlot}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={
                          req.status === "PAID"
                            ? "/operator/sorting"
                            : "/operator/schedule"
                        }
                        className="rounded-md border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                      >
                        Process
                      </Link>
                    </td>
                  </tr>
                ))}
                {requests.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-sm text-muted-foreground"
                    >
                      No assigned requests found.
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

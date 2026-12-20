"use client";

import Link from "next/link";
import { SAMPLE_REQUESTS } from "@/lib/mock-data";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function OperatorRequestsPage() {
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
              {SAMPLE_REQUESTS.map((req) => (
                <tr key={req.id} className="hover:bg-surface-low/60">
                  <td className="px-5 py-3 font-mono text-xs font-semibold">
                    {req.id}
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-medium text-foreground">{req.customerName}</p>
                    <p className="text-xs text-muted-foreground">{req.address}</p>
                  </td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">
                    {req.serviceArea}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                    {req.preferredDate} · {req.timeSlot}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link
                      href="/operator/schedule"
                      className="rounded-md border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                    >
                      Process
                    </Link>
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

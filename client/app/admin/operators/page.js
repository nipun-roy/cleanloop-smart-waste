"use client";

import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { SAMPLE_OPERATORS } from "@/lib/mock-data";

export default function AdminOperatorsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Manage Field Operators
          </h1>
          <p className="text-sm text-muted-foreground">
            Provision operator accounts, assign service areas, and track
            completed pickups.
          </p>
        </div>
        <button
          type="button"
          onClick={() => toast.info("Create Operator form will connect to POST /api/admin/operators.")}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
        >
          <UserPlus className="h-4 w-4" />
          <span>Add Operator</span>
        </button>
      </div>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                <th className="px-5 py-3">Operator</th>
                <th className="px-5 py-3">Vehicle</th>
                <th className="px-5 py-3">Service Area</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3 text-right">Completed</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SAMPLE_OPERATORS.map((op) => (
                <tr key={op.id} className="hover:bg-surface-low/60">
                  <td className="px-5 py-3">
                    <p className="font-medium text-foreground">{op.name}</p>
                    <p className="text-xs text-muted-foreground">{op.email}</p>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-primary">
                    {op.vehicle}
                  </td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">
                    {op.area}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                    {op.phone}
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums">
                    {op.completedPickups}
                  </td>
                  <td className="px-5 py-3">
                    <span className="rounded bg-success-container px-2 py-0.5 font-mono text-[11px] font-semibold text-on-success-container">
                      ACTIVE
                    </span>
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

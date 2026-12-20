"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PackageCheck } from "lucide-react";

export default function OperatorSortingPage() {
  const [recycledKg, setRecycledKg] = useState("31.0");
  const [residueKg, setResidueKg] = useState("3.5");
  const [facility, setFacility] = useState("Northside Certified Sorting Hub");

  const total = (Number(recycledKg) || 0) + (Number(residueKg) || 0);
  const ratio = total > 0 ? (((Number(recycledKg) || 0) / total) * 100).toFixed(1) : "0.0";

  function handleComplete(e) {
    e.preventDefault();
    toast.success(`Sorting logged (${ratio}% recycled). Request marked COMPLETED.`);
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Sorting &amp; Recycling Verification
        </h1>
        <p className="text-sm text-muted-foreground">
          Log facility recovery weights for paid collections to close out the
          ledger.
        </p>
      </div>

      <form
        onSubmit={handleComplete}
        className="space-y-5 rounded-lg border border-border bg-card p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground">
              Recycled Material (kg)
            </span>
            <input
              type="number"
              step="0.1"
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
              value={facility}
              onChange={(e) => setFacility(e.target.value)}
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
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
          >
            <PackageCheck className="h-4 w-4" />
            <span>Complete &amp; Certify Batch</span>
          </button>
        </div>
      </form>
    </div>
  );
}

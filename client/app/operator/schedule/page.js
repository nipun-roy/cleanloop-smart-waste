"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Scale, CheckCircle2 } from "lucide-react";
import { SAMPLE_REQUESTS } from "@/lib/mock-data";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function OperatorScheduleCollectPage() {
  const target = SAMPLE_REQUESTS[2];
  const [actualKg, setActualKg] = useState("21.5");
  const [note, setNote] = useState("Cleanly sorted scrap metals weighed on truck scale.");

  const computedFee = ((Number(actualKg) || 0) * 0.48).toFixed(2);

  function handleRecordCollection(e) {
    e.preventDefault();
    toast.success(
      `Recorded ${actualKg} kg for ${target.id}. Status moved to AWAITING_PAYMENT ($${computedFee}).`
    );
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

      <form
        onSubmit={handleRecordCollection}
        className="space-y-5 rounded-lg border border-border bg-card p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <p className="font-mono text-xs font-semibold text-primary">
              {target.id}
            </p>
            <h2 className="font-heading text-lg font-bold text-foreground">
              {target.customerName} — {target.address}
            </h2>
          </div>
          <StatusBadge status={target.status} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-md border border-border bg-surface-low p-4">
            <p className="text-xs font-semibold text-muted-foreground">
              CATEGORY &amp; RATE
            </p>
            <p className="mt-1 font-heading text-sm font-bold text-foreground">
              Mixed Metals
            </p>
            <p className="font-mono text-xs text-primary">$0.48/kg · Est. 20.0 kg</p>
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
                value={actualKg}
                onChange={(e) => setActualKg(e.target.value)}
                required
                className="h-10 w-full rounded-md border border-border bg-background pr-3 pl-9 font-mono text-sm tabular-nums text-foreground focus:border-primary focus:outline-none"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-semibold text-foreground">
              Operator Collection Notes
            </span>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="rounded-md border border-border bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
          <div>
            <p className="text-xs text-muted-foreground">Computed Final Fee</p>
            <p className="font-mono text-xl font-bold tabular-nums text-primary">
              ${computedFee}
            </p>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Mark Collected &amp; Send Invoice</span>
          </button>
        </div>
      </form>
    </div>
  );
}

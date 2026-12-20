"use client";

import { useState } from "react";
import Link from "next/link";
import { Calculator, ArrowRight } from "lucide-react";
import { WASTE_CATEGORIES } from "@/lib/mock-data";

export function QuickQuoteEstimator() {
  const activeCategories = WASTE_CATEGORIES.filter((c) => c.active);
  const [categoryId, setCategoryId] = useState(activeCategories[0].id);
  const [weightKg, setWeightKg] = useState(15);

  const selected =
    activeCategories.find((c) => c.id === categoryId) || activeCategories[0];
  const safeWeight = Number.isFinite(Number(weightKg)) && Number(weightKg) > 0 ? Number(weightKg) : 0;
  const estimatedTotal = (safeWeight * selected.ratePerKg).toFixed(2);

  return (
    <div className="mt-10 rounded-lg border border-border bg-surface-low p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calculator className="h-4 w-4 text-primary" />
          <h2 className="font-heading text-sm font-bold text-foreground">
            Quick Pickup Fee Estimator
          </h2>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          Scale-verified at curb · No hidden flat fees
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
        <label className="flex flex-col gap-1.5 md:col-span-4">
          <span className="text-xs font-semibold text-foreground">
            Waste Category
          </span>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="h-10 rounded-md border border-border bg-card px-3 text-sm text-foreground focus:border-primary focus:outline-none"
          >
            {activeCategories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} (${cat.ratePerKg.toFixed(2)}/kg)
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 md:col-span-3">
          <span className="text-xs font-semibold text-foreground">
            Estimated Weight (kg)
          </span>
          <input
            type="number"
            min="1"
            max="5000"
            step="0.5"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            className="h-10 rounded-md border border-border bg-card px-3 font-mono text-sm tabular-nums text-foreground focus:border-primary focus:outline-none"
          />
        </label>

        <div className="flex flex-col justify-center rounded-md border border-border bg-card px-4 py-2 md:col-span-3">
          <span className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
            Estimated Fee
          </span>
          <span className="font-mono text-xl font-bold tabular-nums text-primary">
            ${estimatedTotal}
          </span>
        </div>

        <div className="md:col-span-2">
          <Link
            href="/dashboard/request-pickup"
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-md bg-secondary px-4 text-sm font-semibold text-secondary-foreground transition-colors duration-100 hover:bg-secondary-container"
          >
            <span>Book Now</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

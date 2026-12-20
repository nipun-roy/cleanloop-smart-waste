"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { WASTE_CATEGORIES } from "@/lib/mock-data";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState(WASTE_CATEGORIES);

  function toggleActive(id) {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, active: !cat.active } : cat))
    );
    toast.success("Category availability updated.");
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Manage Waste Categories
          </h1>
          <p className="text-sm text-muted-foreground">
            Configure per-kilogram rates and active status for customer booking.
          </p>
        </div>
        <button
          type="button"
          onClick={() => toast.info("Add Category modal will connect to POST /api/categories.")}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
        >
          <Plus className="h-4 w-4" />
          <span>Add Category</span>
        </button>
      </div>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Category Name</th>
                <th className="px-5 py-3">Rate / kg</th>
                <th className="px-5 py-3">Avg. Recovery</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-surface-low/60">
                  <td className="px-5 py-3 font-mono text-xs font-semibold text-primary">
                    {cat.code}
                  </td>
                  <td className="px-5 py-3 font-medium text-foreground">
                    {cat.name}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs font-semibold tabular-nums">
                    ${cat.ratePerKg.toFixed(2)}/kg
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                    {cat.recyclingRate}%
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={
                        cat.active
                          ? "rounded bg-success-container px-2 py-0.5 font-mono text-[11px] font-semibold text-on-success-container"
                          : "rounded bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground"
                      }
                    >
                      {cat.active ? "ACTIVE" : "INACTIVE"}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleActive(cat.id)}
                      className="rounded border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                    >
                      {cat.active ? "Pause" : "Activate"}
                    </button>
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

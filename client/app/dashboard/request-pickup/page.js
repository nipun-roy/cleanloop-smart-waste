"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, Upload } from "lucide-react";
import { SERVICE_AREAS, WASTE_CATEGORIES } from "@/lib/mock-data";

export default function RequestPickupPage() {
  const router = useRouter();
  const activeCategories = WASTE_CATEGORIES.filter((c) => c.active);

  const [selectedIds, setSelectedIds] = useState([
    activeCategories[0].id,
    activeCategories[1].id,
  ]);
  const [weights, setWeights] = useState({
    [activeCategories[0].id]: 15,
    [activeCategories[1].id]: 20,
  });
  const [notes, setNotes] = useState({});
  const [address, setAddress] = useState("420 Oakridge Ave, Loading Dock B");
  const [serviceArea, setServiceArea] = useState(SERVICE_AREAS[0].id);
  const [preferredDate, setPreferredDate] = useState("2026-12-22");
  const [timeSlot, setTimeSlot] = useState("Morning (08:00 – 12:00)");
  const [photoName, setPhotoName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function toggleCategory(id) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      setWeights((w) => ({ ...w, [id]: w[id] || 10 }));
      return [...prev, id];
    });
  }

  const selectedItems = activeCategories.filter((c) => selectedIds.includes(c.id));
  const estimatedTotal = selectedItems.reduce((sum, cat) => {
    const kg = Number(weights[cat.id]) || 0;
    return sum + kg * cat.ratePerKg;
  }, 0);

  async function handleSubmit(e) {
    e.preventDefault();
    if (selectedItems.length === 0) {
      toast.error("Please select at least one waste category.");
      return;
    }
    if (!address.trim()) {
      toast.error("Please enter your pickup street address.");
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      toast.success("Collection Request submitted (Status: REQUESTED).");
      router.push("/dashboard/requests");
    }, 500);
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Request Waste Collection
          </h1>
          <p className="text-sm text-muted-foreground">
            Select categories, estimate weights, and pick a collection window.
          </p>
        </div>
        <span className="font-mono text-xs text-muted-foreground">
          5-Step Collection Form
        </span>
      </div>

      {/* Step Indicator */}
      <div className="grid grid-cols-5 gap-2 rounded-lg border border-border bg-card p-3">
        {[
          { num: 1, label: "Categories", active: true },
          { num: 2, label: "Quantities", active: selectedItems.length > 0 },
          { num: 3, label: "Pickup Info", active: Boolean(address.trim()) },
          { num: 4, label: "Review Fee", active: estimatedTotal > 0 },
          { num: 5, label: "Confirm", active: false },
        ].map((step) => (
          <div
            key={step.num}
            className="flex items-center gap-2 text-xs font-semibold"
          >
            <span
              className={
                step.active
                  ? "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-primary font-mono text-primary-foreground"
                  : "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-muted font-mono text-muted-foreground"
              }
            >
              {step.num}
            </span>
            <span
              className={
                step.active
                  ? "hidden text-primary sm:inline"
                  : "hidden text-muted-foreground sm:inline"
              }
            >
              {step.label}
            </span>
          </div>
        ))}
      </div>

      {/* Step 1: Categories */}
      <section className="space-y-4 rounded-lg border border-border bg-card p-5">
        <h2 className="font-heading text-lg font-bold text-foreground">
          Step 1: Select Active Waste Categories
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {activeCategories.map((cat) => {
            const checked = selectedIds.includes(cat.id);
            return (
              <label
                key={cat.id}
                className={
                  checked
                    ? "flex cursor-pointer flex-col gap-2 rounded-lg border-2 border-primary bg-surface-variant/40 p-4"
                    : "flex cursor-pointer flex-col gap-2 rounded-lg border border-border bg-background p-4 hover:border-primary/60"
                }
              >
                <div className="flex items-center justify-between">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat.id)}
                    className="h-4 w-4 rounded accent-primary"
                  />
                  <span className="font-mono text-xs font-semibold text-primary">
                    ${cat.ratePerKg.toFixed(2)}/kg
                  </span>
                </div>
                <span className="font-heading text-sm font-bold text-foreground">
                  {cat.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {cat.acceptedItems.join(" · ")}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      {/* Step 2: Estimated Weights */}
      <section className="space-y-4 rounded-lg border border-border bg-card p-5">
        <div>
          <h2 className="font-heading text-lg font-bold text-foreground">
            Step 2: Estimated Weight &amp; Optional Photo
          </h2>
          <p className="text-xs text-muted-foreground">
            Estimated weight is for planning only; actual weight is recorded by
            the Operator at pickup.
          </p>
        </div>

        {selectedItems.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-4 text-sm text-muted-foreground">
            Select at least one waste category above to enter estimated weights.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {selectedItems.map((cat) => (
              <div
                key={cat.id}
                className="space-y-3 rounded-md border border-border bg-background p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-sm font-bold text-foreground">
                    {cat.name}
                  </span>
                  <span className="font-mono text-xs text-primary">
                    ${cat.ratePerKg.toFixed(2)}/kg
                  </span>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-foreground">
                    Estimated Weight (kg)
                  </span>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={weights[cat.id] ?? 10}
                    onChange={(e) =>
                      setWeights((prev) => ({ ...prev, [cat.id]: e.target.value }))
                    }
                    className="h-9 rounded-md border border-border bg-card px-3 font-mono text-sm tabular-nums text-foreground focus:border-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-foreground">
                    Notes (Optional)
                  </span>
                  <input
                    type="text"
                    value={notes[cat.id] ?? ""}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [cat.id]: e.target.value }))
                    }
                    placeholder="e.g., 3 rinsed bags near side gate"
                    className="h-9 rounded-md border border-border bg-card px-3 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </label>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-2 rounded-md border border-dashed border-border bg-surface-low p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Upload className="h-4 w-4 text-primary" />
            <div>
              <p className="text-xs font-semibold text-foreground">
                Optional Waste Photo (Cloudinary ready)
              </p>
              <p className="text-xs text-muted-foreground">
                {photoName || "Attach a clear photo to help your operator prepare."}
              </p>
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center justify-center rounded-md border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary">
            <span>Choose Image</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setPhotoName(e.target.files?.[0]?.name || "")}
            />
          </label>
        </div>
      </section>

      {/* Step 3 & Step 4 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-lg border border-border bg-card p-5 lg:col-span-7">
          <h2 className="font-heading text-lg font-bold text-foreground">
            Step 3: Pickup Information
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-xs font-semibold text-foreground">
                Pickup Address
              </span>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
                className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-foreground">
                Active Service Area
              </span>
              <select
                value={serviceArea}
                onChange={(e) => setServiceArea(e.target.value)}
                className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {SERVICE_AREAS.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-foreground">
                Preferred Date
              </span>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-xs font-semibold text-foreground">
                Preferred Time Slot
              </span>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                <option>Morning (08:00 – 12:00)</option>
                <option>Afternoon (13:00 – 17:00)</option>
              </select>
            </label>
          </div>
        </section>

        <section className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface-low p-5 lg:col-span-5">
          <div className="space-y-3">
            <h2 className="font-heading text-lg font-bold text-foreground">
              Step 4: Review Estimate
            </h2>
            <div className="divide-y divide-border text-sm">
              {selectedItems.map((cat) => {
                const kg = Number(weights[cat.id]) || 0;
                const sub = kg * cat.ratePerKg;
                return (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between py-2"
                  >
                    <span className="text-muted-foreground">
                      {cat.name} ({kg} kg × ${cat.ratePerKg.toFixed(2)})
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                      ${sub.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3">
              <span className="font-heading text-base font-bold text-foreground">
                Estimated Collection Fee
              </span>
              <span className="font-mono text-xl font-bold tabular-nums text-primary">
                ${estimatedTotal.toFixed(2)}
              </span>
            </div>

            <p className="text-xs text-muted-foreground">
              Status on submit: <strong className="font-mono">REQUESTED</strong>{" "}
              · Payment: <strong className="font-mono">UNPAID</strong>
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting || selectedItems.length === 0}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-container disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {submitting ? "Submitting Request..." : "Submit Collection Request"}
            </span>
          </button>
        </section>
      </div>
    </form>
  );
}

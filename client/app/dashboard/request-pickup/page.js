"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Upload } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function RequestPickupPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedIds, setSelectedIds] = useState([]);
  const [weights, setWeights] = useState({});
  const [notes, setNotes] = useState({});
  const [address, setAddress] = useState("");
  const [serviceAreaId, setServiceAreaId] = useState("");
  const [preferredDate, setPreferredDate] = useState(
    new Date(Date.now() + 86400000).toISOString().slice(0, 10)
  );
  const [timeSlot, setTimeSlot] = useState("Morning (08:00 – 12:00)");
  const [photoFile, setPhotoFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch("/categories?active=true", { auth: false }).catch(() => ({
        categories: [],
      })),
      apiFetch("/areas?active=true", { auth: false }).catch(() => ({
        areas: [],
      })),
      apiFetch("/auth/me").catch(() => null),
    ]).then(([catRes, areaRes, meRes]) => {
      const catList = catRes.categories || [];
      const areaList = areaRes.areas || [];
      setCategories(catList);
      setAreas(areaList);
      if (catList[0]?._id) {
        setSelectedIds([catList[0]._id]);
        setWeights({ [catList[0]._id]: 10 });
      }
      if (areaList[0]?._id) {
        setServiceAreaId(areaList[0]._id);
      }
      if (meRes?.user?.address) {
        setAddress(meRes.user.address);
      }
      setLoading(false);
    });
  }, []);

  function toggleCategory(id) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      setWeights((w) => ({ ...w, [id]: w[id] || 10 }));
      return [...prev, id];
    });
  }

  const selectedItems = categories.filter((c) => selectedIds.includes(c._id));
  const estimatedTotal = selectedItems.reduce((sum, cat) => {
    const kg = Number(weights[cat._id]) || 0;
    return sum + kg * Number(cat.ratePerKg || 0);
  }, 0);

  async function handleSubmit(e) {
    e.preventDefault();
    if (selectedItems.length === 0) {
      toast.error("Please select at least one waste category.");
      return;
    }
    if (!serviceAreaId) {
      toast.error("Please select an active service area.");
      return;
    }
    if (!address.trim()) {
      toast.error("Please enter your pickup street address.");
      return;
    }

    setSubmitting(true);
    try {
      let wasteImageUrl = "";
      let wasteImagePublicId = "";

      if (photoFile) {
        const fd = new FormData();
        fd.append("image", photoFile);
        try {
          const uploadRes = await apiFetch("/uploads/image", {
            method: "POST",
            body: fd,
          });
          wasteImageUrl = uploadRes.image?.url || "";
          wasteImagePublicId = uploadRes.image?.publicId || "";
        } catch (uploadErr) {
          toast.warning(
            uploadErr.message ||
              "Image upload skipped (configure Cloudinary in server/.env)."
          );
        }
      }

      const payload = {
        serviceAreaId,
        pickupAddress: address.trim(),
        preferredDate,
        timeSlot,
        wasteImageUrl,
        wasteImagePublicId,
        items: selectedItems.map((cat) => ({
          categoryId: cat._id,
          estimatedKg: Number(weights[cat._id]) || 1,
          notes: notes[cat._id] || "",
        })),
      };

      const res = await apiFetch("/requests", {
        method: "POST",
        body: payload,
      });

      toast.success(
        `Collection Request ${res.request?.requestNumber || ""} submitted!`
      );
      router.push(
        res.request?.requestNumber
          ? `/dashboard/requests/${res.request.requestNumber}`
          : "/dashboard/requests"
      );
    } catch (err) {
      toast.error(err.message || "Failed to submit collection request");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Loading active categories &amp; service areas...</span>
      </div>
    );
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
        {categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No active waste categories available. Ask an admin to seed or add
            categories.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const checked = selectedIds.includes(cat._id);
              return (
                <label
                  key={cat._id}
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
                      onChange={() => toggleCategory(cat._id)}
                      className="h-4 w-4 rounded accent-primary"
                    />
                    <span className="font-mono text-xs font-semibold text-primary">
                      ${Number(cat.ratePerKg).toFixed(2)}/kg
                    </span>
                  </div>
                  <span className="font-heading text-sm font-bold text-foreground">
                    {cat.name}
                  </span>
                  {cat.acceptedItems?.length > 0 && (
                    <span className="text-xs text-muted-foreground">
                      {cat.acceptedItems.join(" · ")}
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        )}
      </section>

      {/* Step 2: Estimated Weights & Photo */}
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
                key={cat._id}
                className="space-y-3 rounded-md border border-border bg-background p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-heading text-sm font-bold text-foreground">
                    {cat.name}
                  </span>
                  <span className="font-mono text-xs text-primary">
                    ${Number(cat.ratePerKg).toFixed(2)}/kg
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
                    value={weights[cat._id] ?? 10}
                    onChange={(e) =>
                      setWeights((prev) => ({ ...prev, [cat._id]: e.target.value }))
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
                    value={notes[cat._id] ?? ""}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [cat._id]: e.target.value }))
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
                Optional Waste Photo (Cloudinary)
              </p>
              <p className="text-xs text-muted-foreground">
                {photoFile?.name ||
                  "Attach a clear photo to help your operator prepare."}
              </p>
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center justify-center rounded-md border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary">
            <span>Choose Image</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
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
                placeholder="420 Oakridge Ave, Loading Dock B"
                required
                className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-foreground">
                Active Service Area
              </span>
              <select
                value={serviceAreaId}
                onChange={(e) => setServiceAreaId(e.target.value)}
                required
                className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
              >
                {areas.length === 0 ? (
                  <option value="">No active areas</option>
                ) : (
                  areas.map((area) => (
                    <option key={area._id} value={area._id}>
                      {area.name}
                    </option>
                  ))
                )}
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
                required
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
                const kg = Number(weights[cat._id]) || 0;
                const sub = kg * Number(cat.ratePerKg || 0);
                return (
                  <div
                    key={cat._id}
                    className="flex items-center justify-between py-2"
                  >
                    <span className="text-muted-foreground">
                      {cat.name} ({kg} kg × ${Number(cat.ratePerKg).toFixed(2)})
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
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            <span>
              {submitting ? "Submitting Request..." : "Submit Collection Request"}
            </span>
          </button>
        </section>
      </div>
    </form>
  );
}

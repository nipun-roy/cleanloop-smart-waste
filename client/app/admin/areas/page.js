"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, MapPin, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function AdminAreasPage() {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [scheduleDays, setScheduleDays] = useState("Mon, Wed, Fri");

  async function loadAreas() {
    setLoading(true);
    try {
      const res = await apiFetch("/areas", { auth: false });
      setAreas(res.areas || []);
    } catch (err) {
      toast.error(err.message || "Failed to load service areas");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAreas();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      await apiFetch("/areas", {
        method: "POST",
        body: {
          name: name.trim(),
          code: code.trim().toUpperCase(),
          city: city.trim(),
          description: description.trim(),
          scheduleDays: scheduleDays.trim(),
          isActive: true,
        },
      });
      toast.success("Service area added.");
      setName("");
      setCode("");
      setCity("");
      setDescription("");
      setScheduleDays("Mon, Wed, Fri");
      setShowForm(false);
      await loadAreas();
    } catch (err) {
      toast.error(err.message || "Failed to add service area");
    } finally {
      setCreating(false);
    }
  }

  async function toggleActive(area) {
    try {
      await apiFetch(`/areas/${area._id}`, {
        method: "PATCH",
        body: { isActive: !area.isActive },
      });
      toast.success("Service area updated.");
      await loadAreas();
    } catch (err) {
      toast.error(err.message || "Failed to update service area");
    }
  }

  async function handleDelete(area) {
    if (
      !window.confirm(
        `Delete service area "${area.name}"? If used by existing requests, it will be deactivated instead.`
      )
    ) {
      return;
    }
    try {
      const res = await apiFetch(`/areas/${area._id}`, { method: "DELETE" });
      toast.success(res.message || "Service area removed.");
      await loadAreas();
    } catch (err) {
      toast.error(err.message || "Failed to delete service area");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Manage Service Areas
          </h1>
          <p className="text-sm text-muted-foreground">
            Control active collection zones and weekly pickup schedules.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? "Close Form" : "Add Service Area"}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-4"
        >
          <input
            type="text"
            required
            placeholder="Area Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Code (e.g. OAK-01)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm uppercase"
          />
          <input
            type="text"
            placeholder="City / District"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Schedule Days"
            value={scheduleDays}
            onChange={(e) => setScheduleDays(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="text"
            placeholder="Short description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm sm:col-span-3"
          />
          <button
            type="submit"
            disabled={creating}
            className="h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-container disabled:opacity-50"
          >
            {creating ? "Saving..." : "Create Area"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading service areas...</span>
        </div>
      ) : areas.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No service areas yet. Add one above or run{" "}
          <code className="font-mono">npm run seed:data</code>.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {areas.map((area) => (
            <div
              key={area._id}
              className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-5"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="font-mono text-xs font-semibold text-primary">
                    {area.code}
                  </span>
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    {area.name}
                  </h2>
                  {area.city && (
                    <p className="text-xs font-medium text-muted-foreground">
                      City/District: {area.city}
                    </p>
                  )}
                  {area.description && (
                    <p className="text-xs text-muted-foreground">
                      {area.description}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Schedule: {area.scheduleDays}
                  </p>
                </div>
                <MapPin className="h-5 w-5 text-primary" />
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3">
                <span
                  className={
                    area.isActive
                      ? "rounded bg-success-container px-2 py-0.5 font-mono text-[11px] font-semibold text-on-success-container"
                      : "rounded bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground"
                  }
                >
                  {area.isActive ? "ACTIVE" : "INACTIVE"}
                </span>
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleActive(area)}
                    className="rounded border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                  >
                    {area.isActive ? "Pause Area" : "Activate Area"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(area)}
                    aria-label={`Delete ${area.name}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-destructive/30 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

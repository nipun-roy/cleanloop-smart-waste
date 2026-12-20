"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [ratePerKg, setRatePerKg] = useState("0.35");
  const [description, setDescription] = useState("");

  async function loadCategories() {
    setLoading(true);
    try {
      const res = await apiFetch("/categories", { auth: false });
      setCategories(res.categories || []);
    } catch (err) {
      toast.error(err.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      await apiFetch("/categories", {
        method: "POST",
        body: {
          name: name.trim(),
          code: code.trim().toUpperCase(),
          ratePerKg: Number(ratePerKg),
          description: description.trim(),
          isActive: true,
        },
      });
      toast.success("Waste category created.");
      setName("");
      setCode("");
      setRatePerKg("0.35");
      setDescription("");
      setShowForm(false);
      await loadCategories();
    } catch (err) {
      toast.error(err.message || "Failed to create category");
    } finally {
      setCreating(false);
    }
  }

  async function toggleActive(cat) {
    try {
      await apiFetch(`/categories/${cat._id}`, {
        method: "PATCH",
        body: { isActive: !cat.isActive },
      });
      toast.success(`${cat.name} ${cat.isActive ? "paused" : "activated"}.`);
      await loadCategories();
    } catch (err) {
      toast.error(err.message || "Failed to update category");
    }
  }

  async function handleDelete(cat) {
    if (!window.confirm(`Delete waste category "${cat.name}"? This cannot be undone.`)) {
      return;
    }
    try {
      await apiFetch(`/categories/${cat._id}`, { method: "DELETE" });
      toast.success(`${cat.name} deleted.`);
      await loadCategories();
    } catch (err) {
      toast.error(err.message || "Failed to delete category");
    }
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
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? "Close Form" : "Add Category"}</span>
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
            placeholder="Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm sm:col-span-2"
          />
          <input
            type="text"
            required
            placeholder="Code (e.g. POLY)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm uppercase"
          />
          <input
            type="number"
            step="0.01"
            min="0"
            required
            placeholder="Rate ($/kg)"
            value={ratePerKg}
            onChange={(e) => setRatePerKg(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm"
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
            {creating ? "Saving..." : "Create"}
          </button>
        </form>
      )}

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading waste categories...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Category Name</th>
                  <th className="px-5 py-3">Rate / kg</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {categories.map((cat) => (
                  <tr key={cat._id} className="hover:bg-surface-low/60">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-primary">
                      {cat.code}
                    </td>
                    <td className="px-5 py-3 font-medium text-foreground">
                      {cat.name}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs font-semibold tabular-nums">
                      ${Number(cat.ratePerKg).toFixed(2)}/kg
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={
                          cat.isActive
                            ? "rounded bg-success-container px-2 py-0.5 font-mono text-[11px] font-semibold text-on-success-container"
                            : "rounded bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground"
                        }
                      >
                        {cat.isActive ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleActive(cat)}
                          className="rounded border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                        >
                          {cat.isActive ? "Pause" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          aria-label={`Delete ${cat.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-destructive/30 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-8 text-center text-sm text-muted-foreground"
                    >
                      No waste categories yet. Add one above or run{" "}
                      <code className="font-mono">npm run seed:data</code>.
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

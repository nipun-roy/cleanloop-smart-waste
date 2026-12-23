"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [ratePerKg, setRatePerKg] = useState("0.35");
  const [description, setDescription] = useState("");
  const [acceptedItemsText, setAcceptedItemsText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imagePublicId, setImagePublicId] = useState("");

  async function loadCategories() {
    setLoading(true);
    try {
      const res = await apiFetch("/categories", { auth: false, cacheTtlMs: 0 });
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

  function resetForm() {
    setEditingId("");
    setName("");
    setCode("");
    setRatePerKg("0.35");
    setDescription("");
    setAcceptedItemsText("");
    setImageUrl("");
    setImagePublicId("");
    setShowForm(false);
  }

  function startEdit(cat) {
    setEditingId(cat._id);
    setName(cat.name || "");
    setCode(cat.code || "");
    setRatePerKg(String(cat.ratePerKg ?? "0.35"));
    setDescription(cat.description || "");
    setAcceptedItemsText((cat.acceptedItems || []).join(", "));
    setImageUrl(cat.imageUrl || "");
    setImagePublicId(cat.imagePublicId || "");
    setShowForm(true);
  }

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await apiFetch("/uploads/image", {
        method: "POST",
        body: formData,
      });
      setImageUrl(res.image?.url || "");
      setImagePublicId(res.image?.publicId || "");
      toast.success("Category image uploaded");
    } catch (err) {
      toast.error(err.message || "Image upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!imageUrl.trim()) {
      toast.error("Please upload a category image or provide an image URL");
      return;
    }
    setSaving(true);
    try {
      const acceptedItems = acceptedItemsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        ratePerKg: Number(ratePerKg),
        description: description.trim(),
        acceptedItems,
        imageUrl: imageUrl.trim(),
        imagePublicId,
        isActive: true,
      };

      if (editingId) {
        await apiFetch(`/categories/${editingId}`, {
          method: "PATCH",
          body: payload,
        });
        toast.success("Waste category updated.");
      } else {
        await apiFetch("/categories", {
          method: "POST",
          body: payload,
        });
        toast.success("Waste category created.");
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      toast.error(err.message || "Failed to save category");
    } finally {
      setSaving(false);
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
    if (
      !window.confirm(
        `Delete waste category "${cat.name}"? If used in existing requests, it will be deactivated instead.`
      )
    ) {
      return;
    }
    try {
      const res = await apiFetch(`/categories/${cat._id}`, { method: "DELETE" });
      toast.success(res.message || `${cat.name} removed.`);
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
            Create, edit, upload images, and configure per-kilogram rates for
            waste categories.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (showForm ? resetForm() : setShowForm(true))}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          <span>{showForm ? "Close Form" : "Add Category"}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSave}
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
            className="h-10 rounded-md border border-border bg-background px-3 text-sm sm:col-span-2"
          />
          <input
            type="text"
            placeholder="Accepted items (comma-separated)"
            value={acceptedItemsText}
            onChange={(e) => setAcceptedItemsText(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm sm:col-span-2"
          />
          <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
            <input
              type="url"
              required
              placeholder="Category Image URL (or upload file)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="h-10 flex-1 rounded-md border border-border bg-background px-3 text-sm"
            />
            <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface-low px-3 text-xs font-semibold text-foreground hover:border-primary hover:text-primary">
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? "Uploading..." : "Upload Image"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving || uploading}
            className="h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-container disabled:opacity-50"
          >
            {saving ? "Saving..." : editingId ? "Update Category" : "Create Category"}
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
                  <th className="px-5 py-3">Image</th>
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
                    <td className="px-5 py-3">
                      <img
                        src={cat.imageUrl || "/images/hero-pickup.jpg"}
                        alt={cat.name}
                        className="h-10 w-14 rounded border border-border object-cover"
                      />
                    </td>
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
                          onClick={() => startEdit(cat)}
                          aria-label={`Edit ${cat.name}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-border text-foreground hover:border-primary hover:text-primary"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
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
                      colSpan={6}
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

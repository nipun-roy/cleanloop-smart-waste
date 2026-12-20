"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function CustomerProfilePage() {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [defaultServiceAreaId, setDefaultServiceAreaId] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch("/auth/me").catch(() => null),
      apiFetch("/areas?active=true", { auth: false }).catch(() => ({ areas: [] })),
    ]).then(([meRes, areaRes]) => {
      const areaList = areaRes.areas || [];
      setAreas(areaList);
      if (meRes?.user) {
        setName(meRes.user.name || "");
        setPhone(meRes.user.phone || "");
        setAddress(meRes.user.address || "");
        setDefaultServiceAreaId(
          meRes.user.defaultServiceAreaId || areaList[0]?._id || ""
        );
      }
      setLoading(false);
    });
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/users/me", {
        method: "PATCH",
        body: { name, phone, address, defaultServiceAreaId },
      });
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Loading profile...</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Profile &amp; Pickup Defaults
        </h1>
        <p className="text-sm text-muted-foreground">
          Update your contact information and default service area for faster
          bookings.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-lg border border-border bg-card p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground">
              Full Name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-foreground">
              Phone Number
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-semibold text-foreground">
              Default Pickup Street Address
            </span>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-semibold text-foreground">
              Default Service Area
            </span>
            <select
              value={defaultServiceAreaId}
              onChange={(e) => setDefaultServiceAreaId(e.target.value)}
              className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              {areas.map((area) => (
                <option key={area._id} value={area._id}>
                  {area.name} ({area.code})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex justify-end border-t border-border pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

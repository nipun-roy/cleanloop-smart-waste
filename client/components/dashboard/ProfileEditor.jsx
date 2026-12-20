"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Camera, Loader2, Save } from "lucide-react";
import { apiFetch } from "@/lib/api";

export function ProfileEditor({ initialUser = null, showServiceArea = true }) {
  const router = useRouter();
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(!initialUser);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imgError, setImgError] = useState(false);

  const [name, setName] = useState(initialUser?.name || "");
  const [email, setEmail] = useState(initialUser?.email || "");
  const [role, setRole] = useState(initialUser?.role || "CUSTOMER");
  const [phone, setPhone] = useState(initialUser?.phone || "");
  const [address, setAddress] = useState(initialUser?.address || "");
  const [image, setImage] = useState(initialUser?.image || "");
  const [defaultServiceAreaId, setDefaultServiceAreaId] = useState(
    initialUser?.defaultServiceAreaId || ""
  );

  useEffect(() => {
    Promise.all([
      apiFetch("/auth/me").catch(() => null),
      showServiceArea
        ? apiFetch("/areas?active=true", { auth: false }).catch(() => ({
            areas: [],
          }))
        : Promise.resolve({ areas: [] }),
    ]).then(([meRes, areaRes]) => {
      const areaList = areaRes.areas || [];
      setAreas(areaList);
      if (meRes?.user) {
        setName(meRes.user.name || "");
        setEmail(meRes.user.email || "");
        setRole(meRes.user.role || "CUSTOMER");
        setPhone(meRes.user.phone || "");
        setAddress(meRes.user.address || "");
        setImage(meRes.user.image || "");
        setDefaultServiceAreaId(
          meRes.user.defaultServiceAreaId || areaList[0]?._id || ""
        );
      }
      setLoading(false);
    });
  }, [showServiceArea]);

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const uploadRes = await apiFetch("/uploads/image", {
        method: "POST",
        body: fd,
      });
      const newUrl = uploadRes.image?.url || "";
      if (newUrl) {
        setImage(newUrl);
        setImgError(false);
        await apiFetch("/users/me", {
          method: "PATCH",
          body: { image: newUrl },
        });
        toast.success("Profile photo updated.");
        router.refresh();
      }
    } catch (err) {
      toast.error(err.message || "Failed to upload profile photo");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        image: image.trim(),
      };
      if (showServiceArea && defaultServiceAreaId) {
        body.defaultServiceAreaId = defaultServiceAreaId;
      }

      await apiFetch("/users/me", {
        method: "PATCH",
        body,
      });
      toast.success("Profile updated successfully.");
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Failed to save profile");
    } finally {
      setSaving(false);
    }
  }

  const initials = (name || email || "CL")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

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
          My Profile &amp; Account Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your profile photo, contact details, and pickup preferences.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-lg border border-border bg-card p-6"
      >
        {/* Avatar Row */}
        <div className="flex flex-col items-start gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {image && !imgError ? (
              <img
                src={image}
                alt={name || "Profile photo"}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-16 w-16 rounded-full border border-border object-cover"
              />
            ) : (
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                {initials}
              </span>
            )}
            <div>
              <p className="font-heading text-base font-bold text-foreground">
                {name || "CycleLedger User"}
              </p>
              <p className="text-xs text-muted-foreground">{email}</p>
              <span className="mt-1 inline-block rounded bg-surface-variant px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                {role}
              </span>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
            <span>{uploading ? "Uploading..." : "Change Photo"}</span>
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={handlePhotoUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Editable Fields */}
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
              placeholder="+880 1700-000000"
              className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-xs font-semibold text-foreground">
              Street Address
            </span>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / Road / Area"
              className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            />
          </label>

          {showServiceArea && areas.length > 0 && (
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
          )}
        </div>

        <div className="flex justify-end border-t border-border pt-4">
          <button
            type="submit"
            disabled={saving || uploading}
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

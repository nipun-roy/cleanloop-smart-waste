"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Save } from "lucide-react";
import { SERVICE_AREAS } from "@/lib/mock-data";

export default function CustomerProfilePage() {
  const [name, setName] = useState("Nadia Rahman");
  const [phone, setPhone] = useState("+880 1711-000000");
  const [address, setAddress] = useState("420 Oakridge Ave, Loading Dock B");
  const [defaultArea, setDefaultArea] = useState(SERVICE_AREAS[0].id);

  function handleSave(e) {
    e.preventDefault();
    toast.success("Profile preferences saved.");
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
              value={defaultArea}
              onChange={(e) => setDefaultArea(e.target.value)}
              className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-primary focus:outline-none"
            >
              {SERVICE_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name} ({area.code})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex justify-end border-t border-border pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
          >
            <Save className="h-4 w-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </form>
    </div>
  );
}

"use client";

import { toast } from "sonner";
import { MapPin, Plus } from "lucide-react";
import { SERVICE_AREAS } from "@/lib/mock-data";

export default function AdminAreasPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Manage Service Areas
          </h1>
          <p className="text-sm text-muted-foreground">
            Control active collection zones, weekly schedules, and operator
            coverage.
          </p>
        </div>
        <button
          type="button"
          onClick={() => toast.info("Add Service Area will connect to POST /api/areas.")}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
        >
          <Plus className="h-4 w-4" />
          <span>Add Service Area</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SERVICE_AREAS.map((area) => (
          <div
            key={area.id}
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
                <p className="text-xs text-muted-foreground">
                  Schedule: {area.scheduleDays}
                </p>
              </div>
              <MapPin className="h-5 w-5 text-primary" />
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-border pt-3 text-xs">
              <div>
                <span className="text-muted-foreground">Assigned Operators</span>
                <p className="font-mono text-base font-bold text-foreground">
                  {area.operatorsCount}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Open Requests</span>
                <p className="font-mono text-base font-bold text-primary">
                  {area.activeRequests}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

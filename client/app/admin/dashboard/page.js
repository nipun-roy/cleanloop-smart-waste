"use client";

import { useEffect, useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Loader2,
  Recycle,
  Scale,
  Users,
  Wrench,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/dashboard/admin")
      .then((res) => setStats(res.stats || null))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const kpis = [
    {
      label: "TOTAL CUSTOMERS",
      value: String(stats?.totalCustomers ?? 0),
      icon: Users,
      tone: "text-foreground",
    },
    {
      label: "TOTAL OPERATORS",
      value: String(stats?.totalOperators ?? 0),
      icon: Wrench,
      tone: "text-foreground",
    },
    {
      label: "TOTAL REQUESTS",
      value: String(stats?.totalRequests ?? 0),
      icon: ClipboardList,
      tone: "text-foreground",
    },
    {
      label: "PENDING REQUESTS",
      value: String(stats?.pendingRequests ?? 0),
      icon: Clock,
      tone: "text-secondary",
    },
    {
      label: "SCHEDULED PICKUPS",
      value: String(stats?.scheduledPickups ?? 0),
      icon: CalendarCheck,
      tone: "text-primary",
    },
    {
      label: "COMPLETED REQUESTS",
      value: String(stats?.completedRequests ?? 0),
      icon: CheckCircle2,
      tone: "text-success",
    },
    {
      label: "TOTAL WASTE COLLECTED",
      value: `${Number(stats?.totalWasteCollectedKg ?? 0).toFixed(1)} kg`,
      icon: Scale,
      tone: "text-foreground",
    },
    {
      label: "TOTAL RECYCLED WASTE",
      value: `${Number(stats?.totalRecycledKg ?? 0).toFixed(1)} kg`,
      icon: Recycle,
      tone: "text-success",
    },
    {
      label: "TOTAL REVENUE",
      value: `$${Number(stats?.totalRevenue ?? 0).toFixed(2)}`,
      icon: CreditCard,
      tone: "text-primary",
    },
  ];

  const totalCollected = Number(stats?.totalWasteCollectedKg ?? 0);
  const recycledPct =
    totalCollected > 0
      ? ((Number(stats?.totalRecycledKg ?? 0) / totalCollected) * 100).toFixed(1)
      : "0.0";
  const residuePct =
    totalCollected > 0
      ? ((Number(stats?.totalResidueKg ?? 0) / totalCollected) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Municipal Operations Overview
        </h1>
        <p className="text-sm text-muted-foreground">
          Live platform-wide pickups, recycling diversion ratios, and revenue.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading live analytics...</span>
        </div>
      ) : (
        <>
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="flex items-center justify-between rounded-lg border border-border bg-card p-4"
                >
                  <div>
                    <span className="text-[11px] font-semibold tracking-wider text-muted-foreground">
                      {kpi.label}
                    </span>
                    <span
                      className={`mt-1 block font-mono text-2xl font-bold tabular-nums ${kpi.tone}`}
                    >
                      {kpi.value}
                    </span>
                  </div>
                  <Icon className={`h-6 w-6 shrink-0 ${kpi.tone}`} />
                </div>
              );
            })}
          </section>

          <section className="rounded-lg border border-border bg-card p-5 space-y-4">
            <h2 className="font-heading text-base font-bold text-foreground">
              Recycled vs Non-Recycled Diversion Mix
            </h2>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span>Recycled Material ({recycledPct}%)</span>
                <span className="font-mono tabular-nums">
                  {Number(stats?.totalRecycledKg ?? 0).toFixed(1)} kg
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded bg-surface-low">
                <div
                  className="h-full bg-success"
                  style={{ width: `${Math.min(100, Number(recycledPct))}%` }}
                />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span>Non-Recyclable Residue ({residuePct}%)</span>
                <span className="font-mono tabular-nums">
                  {Number(stats?.totalResidueKg ?? 0).toFixed(1)} kg
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded bg-surface-low">
                <div
                  className="h-full bg-muted-foreground"
                  style={{ width: `${Math.min(100, Number(residuePct))}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 font-mono text-xs">
              <div className="rounded border border-border bg-surface-low p-2.5 text-center">
                COMPLETED: {stats?.completedRequests ?? 0}
              </div>
              <div className="rounded border border-border bg-surface-low p-2.5 text-center">
                SCHEDULED: {stats?.scheduledPickups ?? 0}
              </div>
              <div className="rounded border border-border bg-surface-low p-2.5 text-center">
                REQUESTED: {stats?.pendingRequests ?? 0}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}

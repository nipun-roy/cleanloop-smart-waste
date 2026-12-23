"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  Loader2,
  PackageCheck,
  Scale,
  Truck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function OperatorDashboardPage() {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/dashboard/operator").catch(() => null),
      apiFetch("/requests").catch(() => ({ requests: [] })),
    ]).then(([statsRes, reqRes]) => {
      if (statsRes?.stats) setStats(statsRes.stats);
      if (statsRes?.charts) setCharts(statsRes.charts);
      setRequests(reqRes?.requests || []);
      setLoading(false);
    });
  }, []);

  const kpis = [
    {
      label: "TOTAL ASSIGNED",
      value: String(stats?.assignedCount ?? 0),
      icon: ClipboardList,
      tone: "text-foreground",
    },
    {
      label: "NEW ASSIGNED",
      value: String(stats?.newAssignedCount ?? 0),
      icon: Clock,
      tone: "text-secondary",
    },
    {
      label: "SCHEDULED PICKUPS",
      value: String(stats?.scheduledCount ?? 0),
      icon: CalendarCheck,
      tone: "text-primary",
    },
    {
      label: "COLLECTED REQUESTS",
      value: String(stats?.collectedCount ?? 0),
      icon: PackageCheck,
      tone: "text-warning",
    },
    {
      label: "COMPLETED REQUESTS",
      value: String(stats?.completedCount ?? 0),
      icon: CheckCircle2,
      tone: "text-success",
    },
    {
      label: "TOTAL COLLECTED WEIGHT",
      value: `${Number(stats?.collectedKg ?? 0).toFixed(1)} kg`,
      icon: Scale,
      tone: "text-primary",
    },
  ];

  const categoryData = charts?.categoryDistribution || [];
  const statusData = charts?.statusDistribution || [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Field Operations Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage assigned pickups, confirm schedules, record curbside weights,
            and log recycling outcomes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/operator/requests"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
          >
            <Truck className="h-4 w-4" />
            <span>Assigned Requests</span>
          </Link>
          <Link
            href="/operator/recycling"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
          >
            <PackageCheck className="h-4 w-4" />
            <span>Recycling Queue</span>
          </Link>
        </div>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-lg border border-border bg-card p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-muted-foreground">
                  {kpi.label}
                </span>
                <Icon className={`h-4 w-4 ${kpi.tone}`} />
              </div>
              <p
                className={`mt-2 font-mono text-2xl font-bold tabular-nums ${kpi.tone}`}
              >
                {loading ? "—" : kpi.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Operator Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-border bg-card p-5">
          <h2 className="mb-4 font-heading text-base font-bold text-foreground">
            Collection Statistics by Status
          </h2>
          {statusData.length === 0 ? (
            <p className="py-12 text-center text-xs text-muted-foreground">
              No assigned collection statistics yet.
            </p>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="status" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#1b6b45" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-lg border border-border bg-card p-5">
          <h2 className="mb-4 font-heading text-base font-bold text-foreground">
            Waste Category Distribution (kg)
          </h2>
          {categoryData.length === 0 ? (
            <p className="py-12 text-center text-xs text-muted-foreground">
              No waste category weight data yet.
            </p>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="collectedKg"
                    name="Collected (kg)"
                    fill="#0d9488"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-heading text-base font-bold text-foreground">
            Assigned Collection Queue
          </h2>
          <Link
            href="/operator/requests"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading assigned queue...</span>
          </div>
        ) : requests.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No collection requests assigned to you yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                  <th className="px-5 py-3">Request ID</th>
                  <th className="px-5 py-3">Customer &amp; Address</th>
                  <th className="px-5 py-3">Window</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.slice(0, 5).map((req) => (
                  <tr key={req._id} className="hover:bg-surface-low/60">
                    <td className="px-5 py-3 font-mono text-xs font-semibold">
                      {req.requestNumber}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-foreground">
                        {req.customerId?.name || "Customer"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {req.pickupAddress}
                      </p>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {req.scheduledDate || req.preferredDate} ·{" "}
                      {req.scheduledTimeSlot || req.timeSlot}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/operator/requests/${req.requestNumber}`}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

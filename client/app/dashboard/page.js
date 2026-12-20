"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Loader2,
  PlusCircle,
  Recycle,
  Scale,
  Truck,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function CustomerDashboardPage() {
  const [stats, setStats] = useState(null);
  const [requests, setRequests] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/auth/me").catch(() => null),
      apiFetch("/dashboard/customer").catch(() => null),
      apiFetch("/requests").catch(() => ({ requests: [] })),
    ]).then(([meRes, statsRes, reqRes]) => {
      if (meRes?.user) setUser(meRes.user);
      if (statsRes?.stats) setStats(statsRes.stats);
      setRequests(reqRes?.requests || []);
      setLoading(false);
    });
  }, []);

  const kpis = [
    {
      label: "ACTIVE REQUESTS",
      value: String(stats?.activeRequests ?? 0),
      sub: "In-progress collections",
      icon: Truck,
      tone: "text-primary",
    },
    {
      label: "TOTAL RECYCLED",
      value: `${Number(stats?.totalRecycledKg ?? 0).toFixed(1)} kg`,
      sub: "Certified sorting recovery",
      icon: Recycle,
      tone: "text-success",
    },
    {
      label: "AMOUNT DUE",
      value: `$${Number(stats?.amountDue ?? 0).toFixed(2)}`,
      sub: "Awaiting Stripe settlement",
      icon: CreditCard,
      tone: "text-secondary",
    },
    {
      label: "COMPLETED PICKUPS",
      value: String(stats?.completedPickups ?? 0),
      sub: "Closed in your ledger",
      icon: Scale,
      tone: "text-primary",
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Welcome back{user?.name ? `, ${user.name}` : ""}
          </h1>
          <p className="text-sm text-muted-foreground">
            Track your curbside collection requests, verified weights, and
            payment ledger.
          </p>
        </div>
        <Link
          href="/dashboard/request-pickup"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Request Waste Pickup</span>
        </Link>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
              <p className="mt-1 text-xs text-muted-foreground">{kpi.sub}</p>
            </div>
          );
        })}
      </section>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-heading text-base font-bold text-foreground">
            Recent Collection Requests
          </h2>
          <Link
            href="/dashboard/requests"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading your collection requests...</span>
          </div>
        ) : requests.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            You haven&apos;t submitted any collection requests yet.{" "}
            <Link
              href="/dashboard/request-pickup"
              className="font-semibold text-primary hover:underline"
            >
              Book your first pickup
            </Link>
            .
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                  <th className="px-5 py-3">Request ID</th>
                  <th className="px-5 py-3">Service Area</th>
                  <th className="px-5 py-3">Preferred Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Fee</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.slice(0, 5).map((req) => (
                  <tr key={req._id} className="hover:bg-surface-low/60">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-foreground">
                      {req.requestNumber}
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">
                      {req.serviceAreaId?.name || "—"}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {req.preferredDate}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-foreground">
                      ${Number(req.finalFee ?? req.estimatedFee ?? 0).toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/dashboard/requests/${req.requestNumber}`}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Details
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

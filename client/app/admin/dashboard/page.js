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
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiFetch } from "@/lib/api";

const PIE_COLORS = ["#16a34a", "#64748b", "#0d9488", "#f59e0b", "#6366f1"];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/dashboard/admin")
      .then((res) => {
        setStats(res.stats || null);
        setCharts(res.charts || null);
      })
      .catch(() => {
        setStats(null);
        setCharts(null);
      })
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

  const monthlyRequests = charts?.monthlyRequests || [];
  const monthlyRevenue = charts?.monthlyRevenue || [];
  const categoryDist = charts?.categoryDistribution || [];
  const statusDist = charts?.statusDistribution || [];
  const areaDist = charts?.areaDistribution || [];
  const centerPerf = charts?.recyclingCenterPerformance || [];
  const recycledPie = (charts?.recycledVsNonRecycled || []).filter(
    (d) => d.value > 0
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Municipal Operations Overview
        </h1>
        <p className="text-sm text-muted-foreground">
          Live platform-wide pickups, recycling diversion ratios, area metrics,
          and revenue powered by MongoDB aggregations.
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

          {/* Row 1: Monthly Collection Requests & Monthly Revenue */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-lg border border-border bg-card p-5">
              <h2 className="mb-4 font-heading text-base font-bold text-foreground">
                Monthly Collection Requests
              </h2>
              {monthlyRequests.length === 0 ? (
                <p className="py-12 text-center text-xs text-muted-foreground">
                  No monthly request data yet.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyRequests}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="requests"
                        name="Requests"
                        fill="#1b6b45"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            <section className="rounded-lg border border-border bg-card p-5">
              <h2 className="mb-4 font-heading text-base font-bold text-foreground">
                Monthly Revenue (USD)
              </h2>
              {monthlyRevenue.length === 0 ? (
                <p className="py-12 text-center text-xs text-muted-foreground">
                  No verified revenue transactions yet.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        name="Revenue ($)"
                        stroke="#0d9488"
                        strokeWidth={2.5}
                        dot={{ r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          </div>

          {/* Row 2: Waste Category Distribution & Recycled vs Non-Recycled */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-lg border border-border bg-card p-5">
              <h2 className="mb-4 font-heading text-base font-bold text-foreground">
                Waste Category Distribution (kg)
              </h2>
              {categoryDist.length === 0 ? (
                <p className="py-12 text-center text-xs text-muted-foreground">
                  No category weight data yet.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryDist}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="category" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="collectedKg"
                        name="Weight (kg)"
                        fill="#16a34a"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            <section className="rounded-lg border border-border bg-card p-5">
              <h2 className="mb-4 font-heading text-base font-bold text-foreground">
                Recycled vs Non-Recycled Waste (kg)
              </h2>
              {recycledPie.length === 0 ? (
                <p className="py-12 text-center text-xs text-muted-foreground">
                  No recycling records yet.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={recycledPie}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={85}
                        label
                      >
                        {recycledPie.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={PIE_COLORS[idx % PIE_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          </div>

          {/* Row 3: Status Distribution & Area-wise Statistics */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="rounded-lg border border-border bg-card p-5">
              <h2 className="mb-4 font-heading text-base font-bold text-foreground">
                Collection Request Status Distribution
              </h2>
              {statusDist.length === 0 ? (
                <p className="py-12 text-center text-xs text-muted-foreground">
                  No request status data yet.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statusDist}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="status" tick={{ fontSize: 9 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="count"
                        name="Requests"
                        fill="#f59e0b"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            <section className="rounded-lg border border-border bg-card p-5">
              <h2 className="mb-4 font-heading text-base font-bold text-foreground">
                Area-Wise Collection Statistics
              </h2>
              {areaDist.length === 0 ? (
                <p className="py-12 text-center text-xs text-muted-foreground">
                  No area-wise collection records yet.
                </p>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={areaDist}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                      <XAxis dataKey="area" tick={{ fontSize: 10 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar
                        dataKey="requests"
                        name="Requests"
                        fill="#6366f1"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          </div>

          {/* Row 4: Recycling Center Performance */}
          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="mb-4 font-heading text-base font-bold text-foreground">
              Recycling Center Performance
            </h2>
            {centerPerf.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                No recycling center batches recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-border bg-surface-low text-muted-foreground">
                      <th className="px-4 py-2.5">Recycling Center</th>
                      <th className="px-4 py-2.5 text-right">Batches</th>
                      <th className="px-4 py-2.5 text-right">Recycled (kg)</th>
                      <th className="px-4 py-2.5 text-right">Non-Recyclable (kg)</th>
                      <th className="px-4 py-2.5 text-right">Recovery Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {centerPerf.map((c) => {
                      const tot = c.recycledKg + c.nonRecyclableKg;
                      const pct = tot > 0 ? ((c.recycledKg / tot) * 100).toFixed(1) : "0.0";
                      return (
                        <tr key={c.center}>
                          <td className="px-4 py-2.5 font-medium text-foreground">
                            {c.center}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono">
                            {c.batches}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-success">
                            {c.recycledKg.toFixed(1)} kg
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-muted-foreground">
                            {c.nonRecyclableKg.toFixed(1)} kg
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono font-bold text-primary">
                            {pct}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

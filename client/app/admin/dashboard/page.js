import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Recycle,
  Scale,
  Users,
  Wrench,
} from "lucide-react";
import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";
import AuthStatusCard from "@/components/auth/AuthStatusCard";

const ADMIN_KPIS = [
  { label: "TOTAL CUSTOMERS", value: "1,284", icon: Users, tone: "text-foreground" },
  { label: "TOTAL OPERATORS", value: "24", icon: Wrench, tone: "text-foreground" },
  { label: "TOTAL REQUESTS", value: "3,492", icon: ClipboardList, tone: "text-foreground" },
  { label: "PENDING REQUESTS", value: "19", icon: Clock, tone: "text-secondary" },
  { label: "SCHEDULED PICKUPS", value: "42", icon: CalendarCheck, tone: "text-primary" },
  { label: "COMPLETED REQUESTS", value: "3,310", icon: CheckCircle2, tone: "text-success" },
  { label: "TOTAL WASTE COLLECTED", value: "142,840 kg", icon: Scale, tone: "text-foreground" },
  { label: "TOTAL RECYCLED WASTE", value: "120,842 kg", icon: Recycle, tone: "text-success" },
  { label: "TOTAL REVENUE", value: "$58,420.50", icon: CreditCard, tone: "text-primary" },
];

const MONTHLY_BARS = [
  { month: "Jul", pct: 50, revenue: "$7.2k" },
  { month: "Aug", pct: 64, revenue: "$8.8k" },
  { month: "Sep", pct: 58, revenue: "$8.1k" },
  { month: "Oct", pct: 78, revenue: "$10.4k" },
  { month: "Nov", pct: 88, revenue: "$11.5k" },
  { month: "Dec", pct: 96, revenue: "$12.4k", highlight: true },
];

export default async function AdminDashboardPage() {
  const session = await requireAuth([ROLES.ADMIN]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Municipal Operations Overview
        </h1>
        <p className="text-sm text-muted-foreground">
          Monitor platform-wide pickups, recycling diversion ratios, and revenue.
        </p>
      </div>

      {/* 9 Summary KPI Cards (matching Stitch Admin Overview) */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ADMIN_KPIS.map((kpi) => {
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

      {/* Aggregation Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-foreground">
              Monthly Collection Requests &amp; Revenue
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              Jul – Dec 2026
            </span>
          </div>
          <div className="grid h-48 grid-cols-6 items-end gap-3 border-b border-border pb-2">
            {MONTHLY_BARS.map((bar) => (
              <div
                key={bar.month}
                className="flex h-full flex-col items-center justify-end gap-1.5"
              >
                <span className="font-mono text-[10px] text-muted-foreground">
                  {bar.revenue}
                </span>
                <div
                  className={
                    bar.highlight
                      ? "w-full rounded-t bg-secondary"
                      : "w-full rounded-t bg-primary"
                  }
                  style={{ height: `${bar.pct}%` }}
                />
                <span className="font-mono text-xs text-foreground">
                  {bar.month}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-card p-5 lg:col-span-6">
          <div className="space-y-4">
            <h2 className="font-heading text-base font-bold text-foreground">
              Recycled vs Non-Recycled &amp; Status Mix
            </h2>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span>Recycled Material (84.6%)</span>
                <span className="font-mono tabular-nums">120,842 kg</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded bg-surface-low">
                <div className="h-full bg-success" style={{ width: "84.6%" }} />
              </div>
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span>Non-Recyclable Residue (15.4%)</span>
                <span className="font-mono tabular-nums">21,998 kg</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded bg-surface-low">
                <div
                  className="h-full bg-muted-foreground"
                  style={{ width: "15.4%" }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 font-mono text-xs">
            <div className="rounded border border-border bg-surface-low p-2.5 text-center">
              COMPLETED: 3,310
            </div>
            <div className="rounded border border-border bg-surface-low p-2.5 text-center">
              SCHEDULED: 42
            </div>
            <div className="rounded border border-border bg-surface-low p-2.5 text-center">
              REQUESTED: 19
            </div>
          </div>
        </div>
      </section>

      <AuthStatusCard user={session.user} />
    </div>
  );
}

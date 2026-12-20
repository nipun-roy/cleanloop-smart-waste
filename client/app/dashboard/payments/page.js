"use client";

import Link from "next/link";
import { toast } from "sonner";
import { CreditCard, Download } from "lucide-react";
import { SAMPLE_PAYMENTS } from "@/lib/mock-data";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function CustomerPaymentsPage() {
  const totalPaid = SAMPLE_PAYMENTS.filter((p) => p.status === "PAID").reduce(
    (s, p) => s + p.amount,
    0
  );
  const totalDue = SAMPLE_PAYMENTS.filter((p) => p.status !== "PAID").reduce(
    (s, p) => s + p.amount,
    0
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Payment History
        </h1>
        <p className="text-sm text-muted-foreground">
          Review settled Stripe receipts and pay any awaiting collection fees.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground">
            TOTAL PAID
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-success">
            ${totalPaid.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground">
            OUTSTANDING DUE
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-secondary">
            ${totalDue.toFixed(2)}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-xs font-semibold text-muted-foreground">
            TRANSACTIONS
          </p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-primary">
            {SAMPLE_PAYMENTS.length}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                <th className="px-5 py-3">Payment ID</th>
                <th className="px-5 py-3">Request ID</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Weight</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Amount</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SAMPLE_PAYMENTS.map((pay) => (
                <tr key={pay.id} className="hover:bg-surface-low/60">
                  <td className="px-5 py-3 font-mono text-xs font-semibold text-foreground">
                    {pay.id}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-primary">
                    <Link
                      href={`/dashboard/requests/${pay.requestId}`}
                      className="hover:underline"
                    >
                      {pay.requestId}
                    </Link>
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                    {pay.date}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                    {pay.weightKg.toFixed(1)} kg
                  </td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">
                    {pay.method}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={pay.status} />
                  </td>
                  <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-foreground">
                    ${pay.amount.toFixed(2)}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {pay.status === "PAID" ? (
                      <button
                        type="button"
                        onClick={() => toast.success(`Receipt ${pay.id} ready.`)}
                        className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                      >
                        <Download className="h-3 w-3" />
                        <span>Receipt</span>
                      </button>
                    ) : (
                      <Link
                        href={`/dashboard/requests/${pay.requestId}`}
                        className="inline-flex items-center gap-1 rounded bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground hover:bg-secondary-container"
                      >
                        <CreditCard className="h-3 w-3" />
                        <span>Pay</span>
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

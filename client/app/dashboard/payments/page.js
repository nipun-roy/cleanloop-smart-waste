"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/payments")
      .then((res) => setPayments(res.payments || []))
      .catch(() => setPayments([]))
      .finally(() => setLoading(false));
  }, []);

  const totalPaid = payments
    .filter((p) => p.status === "PAID")
    .reduce((s, p) => s + Number(p.amount || 0), 0);
  const totalDue = payments
    .filter((p) => p.status !== "PAID")
    .reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Payment History
        </h1>
        <p className="text-sm text-muted-foreground">
          Review settled Stripe receipts and track pending collection payments.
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
            PENDING / DUE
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
            {payments.length}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading payment ledger...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                  <th className="px-5 py-3">Payment ID</th>
                  <th className="px-5 py-3">Request ID</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Method</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((pay) => (
                  <tr key={pay._id} className="hover:bg-surface-low/60">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-foreground">
                      {pay.paymentNumber}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-primary">
                      {pay.requestId?.requestNumber ? (
                        <Link
                          href={`/dashboard/requests/${pay.requestId.requestNumber}`}
                          className="hover:underline"
                        >
                          {pay.requestId.requestNumber}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                      {pay.createdAt
                        ? new Date(pay.createdAt).toISOString().slice(0, 10)
                        : "—"}
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {pay.paymentMethod || "Stripe Checkout"}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={pay.status} />
                    </td>
                    <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-foreground">
                      ${Number(pay.amount || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-sm text-muted-foreground"
                    >
                      No payments recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

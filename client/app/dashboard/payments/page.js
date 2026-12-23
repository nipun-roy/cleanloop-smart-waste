"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Loader2, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);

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
                  <th className="px-5 py-3">Transaction ID</th>
                  <th className="px-5 py-3">Request Number</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Method</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                  <th className="px-5 py-3 text-right">Action</th>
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
                      {pay.paidAt || pay.createdAt
                        ? new Date(pay.paidAt || pay.createdAt)
                            .toISOString()
                            .slice(0, 10)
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
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedPayment(pay)}
                        className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
                {payments.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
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

      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-lg border border-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Transaction Receipt
              </h2>
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                aria-label="Close receipt"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Transaction ID</dt>
                <dd className="font-mono font-semibold text-foreground">
                  {selectedPayment.paymentNumber}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Request Number</dt>
                <dd className="font-mono font-semibold text-primary">
                  {selectedPayment.requestId?.requestNumber || "—"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Amount</dt>
                <dd className="font-mono font-bold text-foreground">
                  ${Number(selectedPayment.amount || 0).toFixed(2)}{" "}
                  {(selectedPayment.currency || "usd").toUpperCase()}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Payment Method</dt>
                <dd className="text-foreground">
                  {selectedPayment.paymentMethod || "Stripe Checkout"}
                </dd>
              </div>
              <div className="flex justify-between items-center">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <StatusBadge status={selectedPayment.status} />
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Date</dt>
                <dd className="font-mono text-foreground">
                  {new Date(
                    selectedPayment.paidAt || selectedPayment.createdAt
                  ).toLocaleString()}
                </dd>
              </div>
              {selectedPayment.stripePaymentIntentId && (
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Stripe Ref</dt>
                  <dd className="truncate font-mono text-[11px] text-muted-foreground">
                    {selectedPayment.stripePaymentIntentId}
                  </dd>
                </div>
              )}
            </dl>
            {selectedPayment.requestId?.requestNumber && (
              <div className="border-t border-border pt-3 text-right">
                <Link
                  href={`/dashboard/requests/${selectedPayment.requestId.requestNumber}`}
                  className="inline-flex rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-container"
                >
                  Open Request Details
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

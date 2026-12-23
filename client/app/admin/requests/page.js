"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

const STATUS_OPTIONS = [
  "ALL",
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

const PAYMENT_OPTIONS = ["ALL", "UNPAID", "PENDING", "PAID", "FAILED"];

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [detailTarget, setDetailTarget] = useState(null);

  useEffect(() => {
    setPage(1);
  }, [search, status, paymentStatus, sort]);

  async function loadAll() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (status !== "ALL") params.set("status", status);
      if (paymentStatus !== "ALL") params.set("paymentStatus", paymentStatus);
      if (search.trim()) params.set("search", search.trim());
      params.set("sort", sort);
      params.set("page", String(page));
      params.set("limit", "10");

      const [reqRes, opRes] = await Promise.all([
        apiFetch(`/requests?${params.toString()}`, { cacheTtlMs: 0 }),
        apiFetch("/operators"),
      ]);
      setRequests(reqRes.requests || []);
      if (reqRes.pagination) setPagination(reqRes.pagination);
      setOperators((opRes.operators || []).filter((o) => o.isActive !== false));
    } catch (err) {
      toast.error(err.message || "Failed to load collection requests");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [search, status, paymentStatus, sort, page]);

  async function handleApprove(reqId) {
    setBusyId(reqId);
    try {
      await apiFetch(`/requests/${reqId}/review`, {
        method: "PATCH",
        body: { decision: "APPROVED" },
      });
      toast.success("Request approved.");
      await loadAll();
    } catch (err) {
      toast.error(err.message || "Failed to approve request");
    } finally {
      setBusyId("");
    }
  }

  async function handleConfirmReject(e) {
    e.preventDefault();
    if (!rejectTarget) return;
    if (!rejectReason.trim()) {
      toast.error("Please enter a rejection reason");
      return;
    }
    setBusyId(rejectTarget._id);
    try {
      await apiFetch(`/requests/${rejectTarget._id}/review`, {
        method: "PATCH",
        body: { decision: "REJECTED", reason: rejectReason.trim() },
      });
      toast.success(`Request ${rejectTarget.requestNumber} rejected.`);
      setRejectTarget(null);
      setRejectReason("");
      await loadAll();
    } catch (err) {
      toast.error(err.message || "Failed to reject request");
    } finally {
      setBusyId("");
    }
  }

  async function handleAssign(reqId, operatorId) {
    setBusyId(reqId);
    try {
      const res = await apiFetch(`/requests/${reqId}/assign`, {
        method: "PATCH",
        body: { operatorId: operatorId || "" },
      });
      if (res.unassigned) {
        toast.success("Operator unassigned.");
      } else if (res.reassigned) {
        toast.success("Operator reassigned successfully.");
      } else {
        toast.success("Operator assigned and request approved.");
      }
      await loadAll();
    } catch (err) {
      toast.error(err.message || "Failed to update operator assignment");
    } finally {
      setBusyId("");
    }
  }

  async function handleUndo(reqId) {
    setBusyId(reqId);
    try {
      const res = await apiFetch(`/requests/${reqId}/undo`, {
        method: "PATCH",
      });
      toast.success(`Reverted status to ${res.request?.status || "previous step"}.`);
      await loadAll();
    } catch (err) {
      toast.error(err.message || "Failed to undo status change");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          Manage Collection Requests
        </h1>
        <p className="text-sm text-muted-foreground">
          Search, filter, approve or reject with reason, and assign field
          operators.
        </p>
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search request # or customer name..."
            className="h-9 w-full rounded-md border border-border bg-card pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-9 rounded-md border border-border bg-card px-3 text-xs font-semibold text-foreground"
          >
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                Status: {st}
              </option>
            ))}
          </select>
          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            className="h-9 rounded-md border border-border bg-card px-3 text-xs font-semibold text-foreground"
          >
            {PAYMENT_OPTIONS.map((ps) => (
              <option key={ps} value={ps}>
                Payment: {ps}
              </option>
            ))}
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-9 rounded-md border border-border bg-card px-3 text-xs font-semibold text-foreground"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading requests...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                  <th className="px-4 py-3">Request ID</th>
                  <th className="px-4 py-3">Customer &amp; Area</th>
                  <th className="px-4 py-3">Operator</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-right">Fee</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.map((req) => {
                  const isBusy = busyId === req._id;
                  const canAssign = [
                    "REQUESTED",
                    "APPROVED",
                    "SCHEDULED",
                  ].includes(req.status);
                  const canUndo = [
                    "APPROVED",
                    "REJECTED",
                    "SCHEDULED",
                    "CANCELLED",
                  ].includes(req.status);

                  return (
                    <tr key={req._id} className="hover:bg-surface-low/60">
                      <td className="px-4 py-3 font-mono text-xs font-semibold">
                        {req.requestNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">
                          {req.customerId?.name || "Customer"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {req.serviceAreaId?.name || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {canAssign ? (
                          <select
                            disabled={isBusy}
                            value={req.operatorId?._id || ""}
                            onChange={(e) =>
                              handleAssign(req._id, e.target.value)
                            }
                            className="rounded border border-border bg-background px-2 py-1 text-xs text-foreground focus:border-primary focus:outline-none disabled:opacity-50"
                          >
                            <option value="">Unassigned</option>
                            {operators.map((op) => (
                              <option
                                key={op.id || op._id}
                                value={op.id || op._id}
                              >
                                {op.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span>{req.operatorId?.name || "—"}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={req.paymentStatus} />
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums">
                        $
                        {Number(req.finalFee ?? req.estimatedFee ?? 0).toFixed(
                          2
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDetailTarget(req)}
                            title="View Details"
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-border text-foreground hover:border-primary hover:text-primary"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          {req.status === "REQUESTED" && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleApprove(req._id)}
                                className="rounded bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground hover:bg-primary-container disabled:opacity-50"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => {
                                  setRejectTarget(req);
                                  setRejectReason("");
                                }}
                                className="rounded border border-destructive/40 px-2.5 py-1 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {canUndo && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleUndo(req._id)}
                              title="Undo last status change"
                              className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:opacity-50"
                            >
                              <RotateCcw className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {requests.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-8 text-center text-sm text-muted-foreground"
                    >
                      No collection requests match your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-border px-5 py-3 text-xs text-muted-foreground">
            <span>
              Page {pagination.page} of {pagination.totalPages} ({pagination.total}{" "}
              total)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 font-semibold text-foreground disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 font-semibold text-foreground disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Rejection Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleConfirmReject}
            className="w-full max-w-md space-y-4 rounded-lg border border-border bg-card p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-destructive">
                Reject {rejectTarget.requestNumber}
              </h2>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-border"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-foreground">
                Rejection Reason (required)
              </span>
              <textarea
                rows={3}
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Explain why this request is rejected (e.g., outside service coverage, hazardous materials)..."
                className="rounded-md border border-border bg-background p-3 text-sm"
              />
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-md border border-border px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === rejectTarget._id}
                className="rounded-md bg-destructive px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                Confirm Reject
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Request Details Modal */}
      {detailTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-lg border border-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h2 className="font-heading text-lg font-bold text-foreground">
                  {detailTarget.requestNumber}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {detailTarget.customerId?.name} · {detailTarget.pickupAddress}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailTarget(null)}
                className="inline-flex h-8 w-8 items-center justify-center rounded border border-border"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={detailTarget.status} />
              <StatusBadge status={detailTarget.paymentStatus} />
            </div>
            {detailTarget.rejectionReason && (
              <p className="rounded bg-destructive/10 p-3 text-xs text-destructive">
                <strong>Rejection Reason:</strong> {detailTarget.rejectionReason}
              </p>
            )}
            <div className="space-y-1.5 text-xs">
              <p className="font-semibold text-foreground">Waste Items:</p>
              {(detailTarget.items || []).map((item) => (
                <div
                  key={item._id || item.categoryName}
                  className="flex justify-between border-b border-border/60 py-1"
                >
                  <span>{item.categoryName}</span>
                  <span className="font-mono">
                    Est: {item.estimatedKg} kg | Actual:{" "}
                    {item.actualKg ?? "—"} kg | Rec:{" "}
                    {item.recyclableKg ?? "—"} kg
                  </span>
                </div>
              ))}
            </div>
            {detailTarget.sorting?.sortedAt && (
              <div className="rounded-md border border-border bg-surface-low p-3 text-xs">
                <p className="font-semibold text-foreground">Recycling Summary</p>
                <p className="mt-1 text-muted-foreground">
                  Center: {detailTarget.sorting.facilityName} · Recycled:{" "}
                  {detailTarget.sorting.recycledKg} kg · Non-Recyclable:{" "}
                  {detailTarget.sorting.residueKg} kg
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

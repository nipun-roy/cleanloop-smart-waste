"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Loader2, Search } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

const STATUS_OPTIONS = [
  "ALL",
  "APPROVED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
];

export default function OperatorRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });

  useEffect(() => {
    setPage(1);
  }, [search, status, sort]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status !== "ALL") params.set("status", status);
    if (search.trim()) params.set("search", search.trim());
    params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", "10");

    apiFetch(`/requests?${params.toString()}`)
      .then((res) => {
        setRequests(res.requests || []);
        if (res.pagination) setPagination(res.pagination);
      })
      .catch(() => setRequests([]))
      .finally(() => setLoading(false));
  }, [search, status, sort, page]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">
          My Assigned Requests
        </h1>
        <p className="text-sm text-muted-foreground">
          All collection requests assigned to you. Open any request to confirm
          pickup schedule or record scale-verified collection.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search request #, customer, address..."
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
            <span>Loading assigned requests...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                  <th className="px-5 py-3">Request #</th>
                  <th className="px-5 py-3">Customer &amp; Address</th>
                  <th className="px-5 py-3">Categories &amp; Est. Weight</th>
                  <th className="px-5 py-3">Pickup Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.map((req) => {
                  const estKg = (req.items || []).reduce(
                    (s, i) => s + Number(i.estimatedKg || 0),
                    0
                  );
                  return (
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
                      <td className="px-5 py-3 text-xs text-muted-foreground">
                        <p className="text-foreground">
                          {(req.items || []).map((i) => i.categoryName).join(", ")}
                        </p>
                        <p className="font-mono text-[11px]">
                          Est: {estKg.toFixed(1)} kg
                        </p>
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                        {req.scheduledDate || req.preferredDate}
                        <br />
                        {req.scheduledTimeSlot || req.timeSlot}
                      </td>
                      <td className="px-5 py-3">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Link
                          href={
                            req.status === "PAID"
                              ? "/operator/recycling"
                              : `/operator/requests/${req.requestNumber}`
                          }
                          className="rounded-md border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                        >
                          {req.status === "PAID" ? "Recycle" : "Manage"}
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {requests.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-sm text-muted-foreground"
                    >
                      No assigned requests found.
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
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Search } from "lucide-react";
import { apiFetch } from "@/lib/api";

const CATEGORY_IMAGES = {
  POLY: "/images/service-sorting.jpg",
  PULP: "/images/service-sorting.jpg",
  EWST: "/images/service-ewaste.jpg",
  METL: "/images/service-residential.jpg",
  ORGN: "/images/service-residential.jpg",
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [onlyActive, setOnlyActive] = useState(true);

  useEffect(() => {
    apiFetch("/categories", { auth: false })
      .then((res) => setCategories(res.categories || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = categories.filter((cat) => {
    if (onlyActive && !cat.isActive) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      cat.name?.toLowerCase().includes(q) ||
      cat.description?.toLowerCase().includes(q) ||
      cat.code?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 lg:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl space-y-2">
          <p className="font-mono text-xs font-semibold text-primary">
            MATERIAL RATE DIRECTORY
          </p>
          <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
            Waste categories &amp; per-kilogram rates
          </h1>
          <p className="text-sm text-muted-foreground">
            Compare active collection rates, accepted material guidelines, and
            historical recovery percentages before submitting your request.
          </p>
        </div>
        <Link
          href="/dashboard/request-pickup"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
        >
          <span>Request Pickup</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by category name or code..."
            className="h-9 w-full rounded-md border border-border bg-card pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={onlyActive}
            onChange={(e) => setOnlyActive(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-primary"
          />
          <span>Show active categories only</span>
        </label>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-52 animate-pulse rounded-lg border border-border bg-card"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No waste categories match your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cat) => (
            <article
              key={cat._id}
              className="flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-card"
            >
              <div>
                <div className="aspect-[16/9] w-full overflow-hidden border-b border-border bg-surface-low">
                  <img
                    src={CATEGORY_IMAGES[cat.code] || "/images/hero-pickup.jpg"}
                    alt={cat.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-muted-foreground">
                    {cat.code}
                  </span>
                  <span
                    className={
                      cat.isActive
                        ? "rounded bg-success-container px-2 py-0.5 font-mono text-[11px] font-semibold text-on-success-container"
                        : "rounded bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground"
                    }
                  >
                    {cat.isActive ? "ACTIVE" : "PAUSED"}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    {cat.name}
                  </h2>
                  <span className="font-mono text-sm font-bold tabular-nums text-primary">
                    ${Number(cat.ratePerKg).toFixed(2)}/kg
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {cat.description}
                </p>

                {cat.acceptedItems?.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {cat.acceptedItems.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-foreground"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border bg-surface-low px-5 py-3">
                <span className="font-mono text-xs text-muted-foreground">
                  Recovery: {cat.recyclingRate ?? 85}%
                </span>
                {cat.isActive ? (
                  <Link
                    href="/dashboard/request-pickup"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <span>Select in Request</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Temporarily unavailable
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

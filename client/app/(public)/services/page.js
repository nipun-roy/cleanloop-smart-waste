"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Cpu,
  Home,
  Recycle,
  Scale,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const SERVICES = [
  {
    title: "Household Curbside Pickup",
    audience: "Apartments & Residential Homes",
    image: "/images/service-residential.jpg",
    icon: Home,
    description:
      "On-demand collection for sorted plastics, cardboard, metals, and organics weighed directly at your doorstep.",
    features: [
      "Morning (08:00–12:00) or Afternoon (13:00–17:00) slots",
      "No subscription lock-in — pay per verified kilogram",
      "Digital ledger receipt after operator weighing",
    ],
  },
  {
    title: "Commercial Sorting & Audit",
    audience: "Offices, Cafes & Retail",
    image: "/images/hero-pickup.jpg",
    icon: Building2,
    description:
      "Scheduled multi-bin pickup for businesses with certified recycling diversion metrics for ESG reporting.",
    features: [
      "Loading dock & multi-category batch weighing",
      "Monthly diversion ratio & tonnage summaries",
      "Dedicated service area operators",
    ],
  },
  {
    title: "Certified E-Waste Recovery",
    audience: "Households & IT Teams",
    image: "/images/service-ewaste.jpg",
    icon: Cpu,
    description:
      "Safe handling and material recovery for batteries, circuit boards, monitors, cables, and small electronics.",
    features: [
      "Compliant battery & heavy-metal isolation",
      "Chain-of-custody tracking from pickup to facility",
      "Transparent verified kilogram billing",
    ],
  },
  {
    title: "Sorting & Recycling Verification",
    audience: "Municipal & Partner Facilities",
    image: "/images/service-sorting.jpg",
    icon: Recycle,
    description:
      "Every collected batch is logged by our operators into recycled vs. non-recyclable residue before closing.",
    features: [
      "Category-level actual weight reconciliation",
      "Operator notes & photo proof support",
      "End-to-end 7-stage status timeline",
    ],
  },
];

const FALLBACK_IMAGES = {
  POLY: "/images/service-sorting.jpg",
  PULP: "/images/service-sorting.jpg",
  EWST: "/images/service-ewaste.jpg",
  METL: "/images/service-residential.jpg",
  ORGN: "/images/service-residential.jpg",
};

export default function ServicesPage() {
  const [areas, setAreas] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/areas?active=true", { auth: false }).catch(() => ({ areas: [] })),
      apiFetch("/categories?active=true", { auth: false }).catch(() => ({
        categories: [],
      })),
    ])
      .then(([areaRes, catRes]) => {
        setAreas(areaRes.areas || []);
        setCategories(catRes.categories || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 lg:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl space-y-2">
          <p className="font-mono text-xs font-semibold text-primary">
            CYCLELEDGER SERVICES
          </p>
          <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
            Accountable collection built around verified weight.
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Whether you are clearing household recyclables or running a
            commercial loading dock, every kilogram is weighed on-site and
            tracked to recovery.
          </p>
        </div>
        <Link
          href="/dashboard/request-pickup"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
        >
          <span>Request Waste Pickup</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {SERVICES.map((service) => {
          const Icon = service.icon;
          return (
            <article
              key={service.title}
              className="flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-card"
            >
              <div>
                <div className="aspect-[16/9] w-full overflow-hidden border-b border-border bg-surface-low">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-3 p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-heading text-xl font-bold text-foreground">
                        {service.title}
                      </h2>
                      <p className="text-xs font-medium text-muted-foreground">
                        {service.audience}
                      </p>
                    </div>
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-border bg-surface-low text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>
                  <ul className="space-y-2 pt-2">
                    {service.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-foreground"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="border-t border-border bg-surface-low px-6 py-3.5">
                <Link
                  href="/waste-categories"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                >
                  <Scale className="h-3.5 w-3.5" />
                  <span>Check per-kg category rates</span>
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {/* Dynamic Waste Collection Services from Admin Categories */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold text-primary">
              AVAILABLE COLLECTION STREAMS
            </p>
            <h2 className="font-heading text-2xl font-bold text-foreground">
              Live waste categories we collect
            </h2>
          </div>
          <Link
            href="/waste-categories"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            <span>See full category details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-40 animate-pulse rounded-lg border border-border bg-card"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No active waste categories configured yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat._id}
                className="flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-card"
              >
                <div>
                  <div className="aspect-[16/9] w-full overflow-hidden border-b border-border bg-surface-low">
                    <img
                      src={
                        cat.imageUrl ||
                        FALLBACK_IMAGES[cat.code] ||
                        "/images/hero-pickup.jpg"
                      }
                      alt={cat.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-base font-bold text-foreground">
                        {cat.name}
                      </h3>
                      <span className="rounded bg-surface-variant px-2 py-0.5 font-mono text-xs font-semibold text-primary">
                        ${Number(cat.ratePerKg).toFixed(2)}/kg
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {cat.description}
                    </p>
                  </div>
                </div>
                <div className="border-t border-border bg-surface-low px-4 py-2.5 text-right">
                  <Link
                    href="/dashboard/request-pickup"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <span>Request Pickup</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-lg border border-border bg-card p-6">
        <h2 className="font-heading text-lg font-bold text-foreground">
          Active Service Areas
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Collection schedules currently served by CycleLedger field operators.
        </p>
        {loading ? (
          <p className="mt-4 text-xs text-muted-foreground">
            Loading active service areas...
          </p>
        ) : areas.length === 0 ? (
          <p className="mt-4 text-xs text-muted-foreground">
            No active service areas found yet.
          </p>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {areas.map((area) => (
              <div
                key={area._id}
                className="rounded-md border border-border bg-background p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-primary">
                    {area.code}
                  </span>
                  <span className="rounded bg-success-container px-2 py-0.5 font-mono text-[11px] font-semibold text-on-success-container">
                    ACTIVE
                  </span>
                </div>
                <p className="mt-2 font-heading text-sm font-bold text-foreground">
                  {area.name}
                </p>
                {area.city && (
                  <p className="text-xs text-muted-foreground">{area.city}</p>
                )}
                <p className="mt-1 text-xs text-muted-foreground">
                  {area.scheduleDays}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

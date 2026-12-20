"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  MapPin,
  Recycle,
  Scale,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { QuickQuoteEstimator } from "@/components/home/QuickQuoteEstimator";
import { AiAssistantWidget } from "@/components/chat/AiAssistantWidget";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Select Categories & Weight",
    description:
      "Pick one or more waste categories, enter estimated kilograms, and optionally attach a photo for operator planning.",
    icon: ClipboardCheck,
  },
  {
    step: "02",
    title: "Curbside Scale Verification",
    description:
      "An assigned CycleLedger Operator collects your materials on schedule and records the exact scale-verified weight.",
    icon: Scale,
  },
  {
    step: "03",
    title: "Pay Exact Kilogram Fee",
    description:
      "Review the verified breakdown in your ledger and settle the exact final fee securely via Stripe Checkout.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Certified Sorting & Recovery",
    description:
      "Track recycled vs. non-recyclable diversion ratios once your load clears the certified sorting facility.",
    icon: Recycle,
  },
];

const CATEGORY_IMAGES = {
  POLY: "/images/service-sorting.jpg",
  PULP: "/images/service-sorting.jpg",
  EWST: "/images/service-ewaste.jpg",
  METL: "/images/service-residential.jpg",
  ORGN: "/images/service-residential.jpg",
};

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch("/categories?active=true", { auth: false }).catch(() => ({
        categories: [],
      })),
      apiFetch("/areas?active=true", { auth: false }).catch(() => ({
        areas: [],
      })),
    ]).then(([catRes, areaRes]) => {
      setCategories(catRes.categories || []);
      setAreas(areaRes.areas || []);
      setLoading(false);
    });
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero + Quick-Quote Estimator */}
        <section className="border-b border-border bg-card">
          <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6 lg:py-16">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="flex flex-col gap-6 lg:col-span-7">
                <div className="inline-flex items-center gap-2 self-start rounded-md border border-border bg-surface-variant px-3 py-1">
                  <span
                    className="h-2 w-2 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs font-semibold tracking-wide text-muted-foreground">
                    {areas.length || 4} ACTIVE SERVICE AREAS · SCALE-VERIFIED
                    PICKUPS
                  </span>
                </div>

                <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
                  Weighed at your curb. Tracked to recovery.
                </h1>

                <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
                  Schedule on-demand or recurring waste collection for your
                  household or business. Every pickup is weighed on-site by
                  certified operators, billed transparently per kilogram, and
                  logged through sorting and recycling.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/dashboard/request-pickup"
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors duration-100 hover:bg-primary-container"
                  >
                    <Truck className="h-4 w-4" />
                    <span>Request Waste Pickup</span>
                  </Link>
                  <Link
                    href="/services"
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition-colors duration-100 hover:border-primary hover:text-primary"
                  >
                    <span>Explore Services</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-lg border border-border bg-background">
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-border bg-surface-low">
                    <img
                      src="/images/hero-pickup.jpg"
                      alt="CycleLedger operator weighing sorted recycling bins on a curbside digital scale"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-3 right-3 rounded-md border border-success/40 bg-success-container px-2.5 py-1 font-mono text-[11px] font-semibold text-on-success-container">
                      SCALE-VERIFIED
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between border-b border-border pb-2.5">
                      <p className="font-mono text-xs font-semibold text-primary">
                        LIVE PER-KG RATES
                      </p>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {areas.length || 4} Active Areas
                      </span>
                    </div>

                    <div className="mt-3 space-y-2 text-sm">
                      {loading ? (
                        <p className="text-xs text-muted-foreground">
                          Loading live category rates...
                        </p>
                      ) : categories.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                          No active categories yet.
                        </p>
                      ) : (
                        categories.slice(0, 4).map((cat) => (
                          <div
                            key={cat._id}
                            className="flex items-center justify-between"
                          >
                            <span className="text-xs text-muted-foreground">
                              {cat.name}
                            </span>
                            <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                              ${Number(cat.ratePerKg).toFixed(2)}/kg
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <QuickQuoteEstimator initialCategories={categories} />
          </div>
        </section>

        {/* How CycleLedger Works */}
        <section id="how-it-works" className="border-b border-border bg-card">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs font-semibold text-primary">
                  OPERATIONAL WORKFLOW
                </p>
                <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                  From curb request to verified recovery
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <span>View all service tiers</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.step}
                    className="flex flex-col gap-4 rounded-lg border border-border bg-background p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-primary">
                        STEP {item.step}
                      </span>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <div>
                      <h3 className="font-heading text-base font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Active Waste Categories */}
        <section id="categories" className="border-b border-border bg-surface-low">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs font-semibold text-primary">
                  TRANSPARENT PER-KG PRICING
                </p>
                <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                  Active waste categories
                </h2>
              </div>
              <Link
                href="/categories"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <span>Browse full category directory</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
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
            ) : categories.length === 0 ? (
              <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
                No active waste categories found yet. Admins can create
                categories or run <code className="font-mono">npm run seed:data</code>.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {categories.map((cat) => (
                  <article
                    key={cat._id}
                    className="flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-card transition-colors duration-100 hover:border-primary"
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
                          <h3 className="font-heading text-lg font-bold text-foreground">
                            {cat.name}
                          </h3>
                          <span className="rounded-md bg-surface-variant px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-primary">
                            ${Number(cat.ratePerKg).toFixed(2)}/kg
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed text-muted-foreground">
                          {cat.description}
                        </p>
                        {cat.acceptedItems?.length > 0 && (
                          <ul className="space-y-1 pt-1">
                            {cat.acceptedItems.map((accepted) => (
                              <li
                                key={accepted}
                                className="flex items-center gap-2 text-xs text-muted-foreground"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                                <span>{accepted}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-border bg-surface-low px-5 py-3">
                      <span className="font-mono text-xs text-muted-foreground">
                        {cat.recyclingRate ?? 85}% avg. recovery
                      </span>
                      <Link
                        href="/dashboard/request-pickup"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        <span>Schedule</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-card">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
            <div className="grid grid-cols-1 items-center gap-8 rounded-lg border border-border bg-surface-low p-6 lg:grid-cols-12 lg:p-10">
              <div className="space-y-3 lg:col-span-7">
                <p className="font-mono text-xs font-semibold text-secondary">
                  READY FOR PICKUP?
                </p>
                <h2 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
                  Book a scale-verified collection in under 2 minutes.
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {areas.length > 0
                    ? `Currently operating in ${areas.map((a) => a.name).join(", ")}.`
                    : "Create a customer account to schedule pickups, upload waste photos, and download digital payment receipts."}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-container"
                >
                  <span>Create Free Account</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-md border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
      <AiAssistantWidget />
    </div>
  );
}

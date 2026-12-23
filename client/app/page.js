"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Info,
  Leaf,
  Recycle,
  Scale,
  ShieldCheck,
  Sparkles,
  Truck,
  UserCheck,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { QuickQuoteEstimator } from "@/components/home/QuickQuoteEstimator";
import { AiAssistantWidget } from "@/components/chat/AiAssistantWidget";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Submit Collection Request",
    description:
      "Select active waste categories, enter estimated weights, choose your service area, and submit your pickup window.",
    icon: ClipboardCheck,
  },
  {
    step: "02",
    title: "Admin Approves & Assigns",
    description:
      "Our municipal coordinator reviews your request, approves it, and assigns an active field operator in your zone.",
    icon: UserCheck,
  },
  {
    step: "03",
    title: "Operator Collects Waste",
    description:
      "Your operator confirms the pickup schedule, arrives on site, weighs each category, and records the verified weight.",
    icon: Scale,
  },
  {
    step: "04",
    title: "Pay Verified Collection Fee",
    description:
      "Review the exact per-kilogram invoice in your dashboard and pay securely online via Stripe Checkout.",
    icon: CreditCard,
  },
  {
    step: "05",
    title: "Waste Sorted & Recycled",
    description:
      "Collected materials are sorted into recyclable and non-recyclable streams with full recovery transparency.",
    icon: Recycle,
  },
];

const WHY_CHOOSE_US = [
  {
    icon: Scale,
    title: "Exact Per-Kilogram Billing",
    description:
      "No arbitrary flat rates. Every load is weighed on calibrated scales so you pay only for actual weight.",
  },
  {
    icon: ShieldCheck,
    title: "Verified End-to-End Tracking",
    description:
      "Follow your request from submission to sorting facility completion with real-time status history and notifications.",
  },
  {
    icon: Leaf,
    title: "Higher Landfill Diversion",
    description:
      "Category-level sorting maximizes plastic, paper, metal, and e-waste recovery instead of mixed dumping.",
  },
  {
    icon: Sparkles,
    title: "AI Recycling Guidance",
    description:
      "Ask our built-in AI Waste Assistant anytime to classify items, prepare recyclables, or estimate collection needs.",
  },
];

const AWARENESS_CARDS = [
  {
    metric: "1 Ton Paper",
    impact: "Saves ~17 trees and 26,000 liters of water when kept clean and dry.",
    tip: "Flatten cardboard boxes and keep paper free from food grease.",
  },
  {
    metric: "95% Energy Saved",
    impact: "Recycling aluminum and mixed metals uses a fraction of virgin ore smelting energy.",
    tip: "Rinse cans and separate ferrous metals from batteries or electronics.",
  },
  {
    metric: "Zero Toxic Leachate",
    impact: "Proper e-waste recovery prevents lead, mercury, and lithium from entering soil.",
    tip: "Never bin old phones, chargers, or batteries with household trash.",
  },
];

const FALLBACK_IMAGES = {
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
  const [selectedCat, setSelectedCat] = useState(null);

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

  function getCategoryImage(cat) {
    return cat.imageUrl || FALLBACK_IMAGES[cat.code] || "/images/hero-pickup.jpg";
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />

      <main className="flex-1">
        {/* Section 1: Hero + Additional Section A (Quick-Quote Estimator) */}
        <section className="border-b border-border bg-card">
          <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6 lg:py-16">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col gap-6 lg:col-span-7"
              >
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
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08 }}
                className="lg:col-span-5"
              >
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
              </motion.div>
            </div>

            <QuickQuoteEstimator initialCategories={categories} />
          </div>
        </section>

        {/* Section 2: Dynamic Waste Categories */}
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
                href="/waste-categories"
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
                    className="h-64 animate-pulse rounded-lg border border-border bg-card"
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
                          src={getCategoryImage(cat)}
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
                            {cat.acceptedItems.slice(0, 3).map((accepted) => (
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
                      <button
                        type="button"
                        onClick={() => setSelectedCat(cat)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:text-primary"
                      >
                        <Info className="h-3.5 w-3.5" />
                        <span>Learn More</span>
                      </button>
                      <Link
                        href="/dashboard/request-pickup"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        <span>Request Pickup</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Section 3: Why Choose Us? */}
        <section id="why-choose-us" className="border-b border-border bg-card">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
            <div className="mb-10 max-w-2xl">
              <p className="font-mono text-xs font-semibold text-primary">
                WHY CHOOSE CYCLELEDGER
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                Built for fair pricing, clean neighborhoods, and verifiable recycling
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE_US.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.title}
                    className="flex flex-col gap-3 rounded-lg border border-border bg-background p-5"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-surface-variant text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="font-heading text-base font-bold text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 4: How It Works (5-Step Collection Process) */}
        <section id="how-it-works" className="border-b border-border bg-surface-low">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
            <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs font-semibold text-primary">
                  HOW IT WORKS
                </p>
                <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                  Five transparent steps from pickup to recycling
                </h2>
              </div>
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                <span>Explore all services</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-5">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.step}
                    className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-primary">
                        STEP {item.step}
                      </span>
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface-low text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <div>
                      <h3 className="font-heading text-sm font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 5: Recycling Awareness */}
        <section id="recycling-awareness" className="border-b border-border bg-card">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
            <div className="mb-10 max-w-2xl">
              <p className="font-mono text-xs font-semibold text-success">
                RECYCLING AWARENESS
              </p>
              <h2 className="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                Small sorting habits create measurable environmental impact
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Separating dry recyclables, metals, and e-waste at home keeps
                contamination low and doubles recovery rates at sorting centers.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {AWARENESS_CARDS.map((card) => (
                <article
                  key={card.metric}
                  className="flex flex-col justify-between gap-4 rounded-lg border border-border bg-surface-low p-6"
                >
                  <div className="space-y-2">
                    <span className="inline-block rounded bg-success-container px-2.5 py-1 font-mono text-xs font-bold text-on-success-container">
                      {card.metric}
                    </span>
                    <p className="text-sm font-medium leading-relaxed text-foreground">
                      {card.impact}
                    </p>
                  </div>
                  <p className="border-t border-border pt-3 text-xs text-muted-foreground">
                    <strong className="text-foreground">Tip:</strong> {card.tip}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 6: Additional Section B — Active Service Areas & Final CTA */}
        <section className="bg-surface-low">
          <div className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
            <div className="grid grid-cols-1 items-center gap-8 rounded-lg border border-border bg-card p-6 lg:grid-cols-12 lg:p-10">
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

      {/* Learn More Category Modal */}
      {selectedCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-lg border border-border bg-card shadow-xl">
            <div className="relative aspect-[16/9] w-full bg-surface-low">
              <img
                src={getCategoryImage(selectedCat)}
                alt={selectedCat.name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedCat(null)}
                aria-label="Close modal"
                className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-card/90 text-foreground hover:bg-card"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-xs font-semibold text-muted-foreground">
                    {selectedCat.code}
                  </span>
                  <h2 className="font-heading text-xl font-bold text-foreground">
                    {selectedCat.name}
                  </h2>
                </div>
                <span className="rounded-md bg-surface-variant px-3 py-1 font-mono text-sm font-bold text-primary">
                  ${Number(selectedCat.ratePerKg).toFixed(2)}/kg
                </span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {selectedCat.description}
              </p>
              {selectedCat.acceptedItems?.length > 0 && (
                <div>
                  <h3 className="mb-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Accepted Waste Examples
                  </h3>
                  <ul className="space-y-1.5">
                    {selectedCat.acceptedItems.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs text-foreground"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-success" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="font-mono text-xs text-muted-foreground">
                  Avg. Recovery: {selectedCat.recyclingRate ?? 85}%
                </span>
                <Link
                  href="/dashboard/request-pickup"
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary-container"
                >
                  <span>Request Pickup</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <PublicFooter />
      <AiAssistantWidget />
    </div>
  );
}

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
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { QuickQuoteEstimator } from "@/components/home/QuickQuoteEstimator";
import { AiAssistantWidget } from "@/components/chat/AiAssistantWidget";
import { SERVICE_AREAS, WASTE_CATEGORIES } from "@/lib/mock-data";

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

const IMPACT_METRICS = [
  { label: "WASTE COLLECTED", value: "142,840 kg", detail: "Scale-verified municipal ledger" },
  { label: "RECYCLING DIVERSION", value: "84.6%", detail: "120,842 kg recovered" },
  { label: "ACTIVE OPERATORS", value: "24", detail: "Across 4 active service areas" },
  { label: "COMPLETED PICKUPS", value: "3,310", detail: "Avg. 99.2% on-time arrival" },
];

export default function HomePage() {
  const activeCategories = WASTE_CATEGORIES.filter((c) => c.active);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <PublicNavbar />

      <main className="flex-1">
        {/* Section 1: Compact Hero + Quick-Quote Estimator */}
        <section className="border-b border-border bg-card">
          <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6 lg:py-16">
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="flex flex-col gap-6 lg:col-span-7">
                <div className="inline-flex items-center gap-2 self-start rounded-md border border-border bg-surface-variant px-3 py-1">
                  <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                  <span className="font-mono text-xs font-semibold tracking-wide text-muted-foreground">
                    4 ACTIVE SERVICE AREAS · SCALE-VERIFIED PICKUPS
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

              {/* Operational Ledger Snapshot Card */}
              <div className="lg:col-span-5">
                <div className="rounded-lg border border-border bg-background p-5">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <div>
                      <p className="font-mono text-xs font-semibold text-primary">
                        LIVE LEDGER SAMPLE
                      </p>
                      <p className="font-heading text-base font-bold text-foreground">
                        REQ-2026-0419
                      </p>
                    </div>
                    <span className="rounded-md border border-success/30 bg-success-container px-2.5 py-1 font-mono text-xs font-semibold text-on-success-container">
                      SCALE VERIFIED
                    </span>
                  </div>

                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Recyclable Polymers</span>
                      <span className="font-mono text-xs tabular-nums text-foreground">
                        16.5 kg × $0.35 = <strong>$5.78</strong>
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Cardboard &amp; Pulp</span>
                      <span className="font-mono text-xs tabular-nums text-foreground">
                        18.0 kg × $0.22 = <strong>$3.96</strong>
                      </span>
                    </div>
                    <div className="flex items-center justify-between border-t border-border pt-3">
                      <span className="font-semibold text-foreground">Verified Total</span>
                      <span className="font-mono text-lg font-bold tabular-nums text-primary">
                        $9.74
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      <span>Oakridge Residential</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-success" />
                      <span>94% Recycled Ratio</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <QuickQuoteEstimator />
          </div>
        </section>

        {/* Section 2: Operational Transparency Metrics */}
        <section className="border-b border-border bg-surface-low">
          <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {IMPACT_METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-lg border border-border bg-card p-5"
                >
                  <p className="text-xs font-semibold tracking-wider text-muted-foreground">
                    {metric.label}
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-primary">
                    {metric.value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {metric.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: How CycleLedger Works */}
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

        {/* Section 4: Active Waste Categories & Rates */}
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

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {activeCategories.map((cat) => (
                <article
                  key={cat.id}
                  className="flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-card transition-colors duration-100 hover:border-primary"
                >
                  <div className="space-y-3 p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-lg font-bold text-foreground">
                        {cat.name}
                      </h3>
                      <span className="rounded-md bg-surface-variant px-2.5 py-1 font-mono text-xs font-semibold tabular-nums text-primary">
                        ${cat.ratePerKg.toFixed(2)}/kg
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {cat.description}
                    </p>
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
                  </div>
                  <div className="flex items-center justify-between border-t border-border bg-surface-low px-5 py-3">
                    <span className="font-mono text-xs text-muted-foreground">
                      {cat.recyclingRate}% avg. recovery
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
          </div>
        </section>

        {/* Section 5: Service Areas & Final CTA */}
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
                  Currently operating in{" "}
                  {SERVICE_AREAS.map((a) => a.name).join(", ")}. Create a
                  customer account to schedule pickups, upload waste photos, and
                  download digital payment receipts.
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

import Link from "next/link";
import { ArrowRight, Leaf, Recycle, Scale, ShieldCheck, Users } from "lucide-react";

export const metadata = {
  title: "About Us | CycleLedger",
  description:
    "Learn how CycleLedger transforms household and commercial waste collection with verified weights and certified recycling.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 lg:px-6">
      <section className="grid grid-cols-1 items-center gap-8 border-b border-border pb-12 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <p className="font-mono text-xs font-semibold text-primary">
            ABOUT CYCLELEDGER
          </p>
          <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Accountable waste collection designed for zero-guesswork recycling.
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            CycleLedger bridges households, commercial offices, municipal field
            operators, and certified sorting facilities on one transparent
            platform. Every pickup is weighed on-site, billed fairly per
            kilogram, and audited through final recycling diversion.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/dashboard/request-pickup"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
            >
              <span>Request Waste Pickup</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/waste-categories"
              className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
            >
              <span>View Waste Categories</span>
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-lg border border-border bg-card">
            <img
              src="/images/service-sorting.jpg"
              alt="CycleLedger sorting facility team"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            icon: Scale,
            title: "Scale-Verified Transparency",
            body: "No flat hidden fees. Customers only pay for the exact verified kilograms recorded at pickup.",
          },
          {
            icon: Recycle,
            title: "Certified Material Diversion",
            body: "Operators separate and log recyclable vs. non-recyclable quantities for every single category.",
          },
          {
            icon: Users,
            title: "Three-Role Accountability",
            body: "Dedicated portals for Customers, Field Operators, and Municipal Admins keep every handoff auditable.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.title}
              className="rounded-lg border border-border bg-card p-6 space-y-3"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-surface-variant text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="font-heading text-lg font-bold text-foreground">
                {item.title}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.body}
              </p>
            </article>
          );
        })}
      </section>

      <section
        id="privacy"
        className="rounded-lg border border-border bg-card p-6 space-y-3"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h2 className="font-heading text-xl font-bold text-foreground">
            Privacy Policy
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          CycleLedger collects only the information necessary to schedule waste
          pickups, verify weights, process secure Stripe payments, and provide
          recycling summaries. Payment card details are handled exclusively by
          Stripe and are never stored on our servers.
        </p>
      </section>

      <section
        id="terms"
        className="rounded-lg border border-border bg-card p-6 space-y-3"
      >
        <div className="flex items-center gap-2">
          <Leaf className="h-5 w-5 text-success" />
          <h2 className="font-heading text-xl font-bold text-foreground">
            Terms &amp; Conditions
          </h2>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Estimated collection fees are calculated from customer-provided
          weights and current per-kilogram category rates. Final collection fees
          are determined after on-site operator weighing. Requests may be
          cancelled prior to collection while in REQUESTED, APPROVED, or
          SCHEDULED status.
        </p>
      </section>
    </div>
  );
}

import Link from "next/link";
import { Mail, MapPin, Phone, Recycle } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Recycle className="h-4 w-4" />
              </span>
              <span className="font-heading text-lg font-bold text-foreground">
                CycleLedger
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Smart Waste Collection &amp; Recycling Platform. Weighed at your
              curb, billed transparently per kilogram, and tracked to certified
              recycling facilities.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow CycleLedger on X"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {/* Latest X Logo */}
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow CycleLedger on Facebook"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M13.5 22v-8.25h2.77l.41-3.22h-3.18V8.48c0-.93.26-1.56 1.59-1.56h1.7V4.04A22.7 22.7 0 0 0 14.32 3.9c-2.45 0-4.13 1.5-4.13 4.24v2.39H7.41v3.22h2.78V22h3.31z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Follow CycleLedger on LinkedIn"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5A1.96 1.96 0 1 0 5.29 7.42A1.96 1.96 0 0 0 5.25 3.5ZM20.44 12.92C20.44 9.75 18.75 8.27 16.49 8.27C14.67 8.27 13.86 9.27 13.4 9.97V8.5H10.02C10.07 9.47 10.02 19.5 10.02 19.5H13.4V13.36C13.4 13.03 13.43 12.7 13.53 12.46C13.8 11.8 14.41 11.12 15.44 11.12C16.79 11.12 17.33 12.15 17.33 13.66V19.5H20.71L20.44 12.92Z" />
                </svg>
              </a>
            </div>
          </div>

          <div className="space-y-3 md:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="text-foreground hover:text-primary">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-foreground hover:text-primary">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/services" className="text-foreground hover:text-primary">
                  Our Services
                </Link>
              </li>
              <li>
                <Link href="/waste-categories" className="text-foreground hover:text-primary">
                  Waste Categories
                </Link>
              </li>
              <li>
                <Link href="/dashboard/request-pickup" className="text-foreground hover:text-primary">
                  Request Pickup
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Waste Categories
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/waste-categories" className="text-foreground hover:text-primary">
                  Recyclable Plastics &amp; Polymers
                </Link>
              </li>
              <li>
                <Link href="/waste-categories" className="text-foreground hover:text-primary">
                  Cardboard &amp; Paper Pulp
                </Link>
              </li>
              <li>
                <Link href="/waste-categories" className="text-foreground hover:text-primary">
                  E-Waste &amp; Batteries
                </Link>
              </li>
              <li>
                <Link href="/waste-categories" className="text-foreground hover:text-primary">
                  Mixed Metals &amp; Organics
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Contact Us
            </h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <a href="mailto:support@cycleledger.eco" className="hover:text-primary">
                  support@cycleledger.eco
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <a href="tel:+8801700123456" className="hover:text-primary">
                  +880 1700-123456
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>42 Green Recovery Park, Municipal Eco District</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CycleLedger. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about#privacy" className="hover:text-primary hover:underline">
              Privacy Policy
            </Link>
            <Link href="/about#terms" className="hover:text-primary hover:underline">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

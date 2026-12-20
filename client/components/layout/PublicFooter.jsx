import Link from "next/link";
import { Recycle } from "lucide-react";

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Recycle className="h-4 w-4" />
              </span>
              <span className="font-heading text-lg font-bold text-foreground">
                CycleLedger
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Weighed at your curb, billed by the kilogram, and tracked to
              certified sorting facilities across active municipal service areas.
            </p>
          </div>

          <div className="space-y-3 md:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Platform
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/services" className="text-foreground hover:text-primary">
                  Our Services
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-foreground hover:text-primary">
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

          <div className="space-y-3 md:col-span-2">
            <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Portals
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/dashboard" className="text-foreground hover:text-primary">
                  Customer Portal
                </Link>
              </li>
              <li>
                <Link href="/operator/dashboard" className="text-foreground hover:text-primary">
                  Operator Portal
                </Link>
              </li>
              <li>
                <Link href="/admin/dashboard" className="text-foreground hover:text-primary">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Active Service Areas
            </h3>
            <p className="font-mono text-xs leading-6 text-muted-foreground">
              OAK-01 Oakridge Residential
              <br />
              DTN-02 Downtown Core
              <br />
              NTH-03 Northside Industrial
              <br />
              RIV-04 Riverside Commons
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} CycleLedger. Scale-verified waste operations.</p>
          <p className="font-mono">TRANSPARENT KG BILLING · CERTIFIED RECOVERY</p>
        </div>
      </div>
    </footer>
  );
}

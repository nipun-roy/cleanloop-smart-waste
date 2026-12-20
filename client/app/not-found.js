import Link from "next/link";
import { FileQuestion } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-border bg-surface-low text-primary">
          <FileQuestion className="h-6 w-6" />
        </div>
        <p className="font-mono text-xs font-semibold text-primary">HTTP 404</p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-foreground">
          Page Not Found
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The CycleLedger page or collection request record you are looking for
          does not exist or has been moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
          >
            Return Home
          </Link>
          <Link
            href="/auth-redirect"
            className="inline-flex items-center justify-center rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
          >
            My Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

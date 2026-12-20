import Link from "next/link";
import { Lock } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-md border border-warning/30 bg-warning-container text-on-warning-container">
          <Lock className="h-6 w-6" />
        </div>
        <p className="font-mono text-xs font-semibold text-warning">HTTP 401</p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-foreground">
          Authentication Required
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You must be signed in to access this page. Please log in with your
          CycleLedger account to continue.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
          >
            Go to Login
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:border-primary hover:text-primary"
          >
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}

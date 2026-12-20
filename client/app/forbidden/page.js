import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ForbiddenPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-700 mb-4">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <h1 className="text-3xl font-bold mb-2">403 — Access Denied</h1>
      <p className="text-muted-foreground max-w-md mb-6">
        You do not have permission to view this page, or your account has been deactivated.
      </p>
      <div className="flex gap-3">
        <Button asChild className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Link href="/auth-redirect">Go to My Dashboard</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back Home</Link>
        </Button>
      </div>
    </div>
  );
}

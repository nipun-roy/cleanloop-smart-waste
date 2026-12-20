import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 mb-4">
        <Lock className="h-7 w-7" />
      </div>
      <h1 className="text-3xl font-bold mb-2">401 — Unauthorized</h1>
      <p className="text-muted-foreground max-w-md mb-6">
        You must be signed in to access this page. Please log in with your account to continue.
      </p>
      <div className="flex gap-3">
        <Button asChild className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Link href="/login">Go to Login</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back Home</Link>
        </Button>
      </div>
    </div>
  );
}

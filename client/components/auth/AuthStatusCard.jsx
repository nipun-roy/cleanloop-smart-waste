"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LogOut, ShieldCheck, Loader2 } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { apiFetch, clearCachedToken } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function AuthStatusCard({ user }) {
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const [backendUser, setBackendUser] = useState(null);

  async function handleVerifyBackend() {
    try {
      setChecking(true);
      const res = await apiFetch("/auth/me");
      setBackendUser(res.user);
      toast.success("Express JWT verified successfully!");
    } catch (err) {
      toast.error(err.message || "Failed to verify JWT with Express backend");
    } finally {
      setChecking(false);
    }
  }

  async function handleLogout() {
    clearCachedToken();
    await signOut();
    toast.success("Logged out");
    router.replace("/login");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div>
          <CardTitle className="text-lg">Signed in as {user.name}</CardTitle>
          <p className="text-sm text-muted-foreground">{user.email}</p>
        </div>
        <Badge className="bg-primary text-primary-foreground">{user.role || "CUSTOMER"}</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={handleVerifyBackend} disabled={checking}>
            {checking ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="mr-2 h-4 w-4 text-primary" />
            )}
            Verify Express JWT
          </Button>
          <Button variant="destructive" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>

        {backendUser && (
          <pre className="rounded-md bg-muted p-3 text-xs overflow-x-auto">
            {JSON.stringify(backendUser, null, 2)}
          </pre>
        )}
      </CardContent>
    </Card>
  );
}

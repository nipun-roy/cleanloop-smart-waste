import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";
import AuthStatusCard from "@/components/auth/AuthStatusCard";

export default async function AdminDashboardPage() {
  const session = await requireAuth([ROLES.ADMIN]);
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Admin Dashboard</h1>
      <AuthStatusCard user={session.user} />
    </div>
  );
}

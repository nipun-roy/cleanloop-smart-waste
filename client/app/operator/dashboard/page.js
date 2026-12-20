import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";
import AuthStatusCard from "@/components/auth/AuthStatusCard";

export default async function OperatorDashboardPage() {
  const session = await requireAuth([ROLES.OPERATOR]);
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <h1 className="text-2xl font-bold">Operator Dashboard</h1>
      <AuthStatusCard user={session.user} />
    </div>
  );
}

import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";

export default async function CustomerDashboardLayout({ children }) {
  await requireAuth([ROLES.CUSTOMER]);
  return <div className="min-h-screen bg-muted/30">{children}</div>;
}

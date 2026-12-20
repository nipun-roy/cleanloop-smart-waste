import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";

export default async function AdminLayout({ children }) {
  await requireAuth([ROLES.ADMIN]);
  return <div className="min-h-screen bg-muted/30">{children}</div>;
}

import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";

export default async function OperatorLayout({ children }) {
  await requireAuth([ROLES.OPERATOR]);
  return <div className="min-h-screen bg-muted/30">{children}</div>;
}

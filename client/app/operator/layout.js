import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";
import { DashboardShell } from "@/components/layout/DashboardShell";

const OPERATOR_NAV = [
  { href: "/operator/dashboard", label: "Overview", icon: "dashboard", exact: true },
  { href: "/operator/requests", label: "Assigned Requests", icon: "requests" },
  { href: "/operator/schedule", label: "Schedule & Collect", icon: "truck" },
  { href: "/operator/recycling", label: "Sorting & Recycling", icon: "sorting" },
  { href: "/operator/profile", label: "Profile", icon: "profile" },
];

export default async function OperatorLayout({ children }) {
  const session = await requireAuth([ROLES.OPERATOR]);

  return (
    <DashboardShell
      role={ROLES.OPERATOR}
      portalTitle="Operator Portal"
      user={session.user}
      navItems={OPERATOR_NAV}
    >
      {children}
    </DashboardShell>
  );
}

import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";
import { DashboardShell } from "@/components/layout/DashboardShell";

const ADMIN_NAV = [
  { href: "/admin/dashboard", label: "Overview", icon: "dashboard", exact: true },
  { href: "/admin/categories", label: "Waste Categories", icon: "categories" },
  { href: "/admin/operators", label: "Operators", icon: "operators" },
  { href: "/admin/areas", label: "Service Areas", icon: "areas" },
  { href: "/admin/requests", label: "Collection Requests", icon: "requests" },
  { href: "/admin/profile", label: "Profile", icon: "profile" },
];

export default async function AdminLayout({ children }) {
  const session = await requireAuth([ROLES.ADMIN]);

  return (
    <DashboardShell
      role={ROLES.ADMIN}
      portalTitle="Admin Dashboard"
      user={session.user}
      navItems={ADMIN_NAV}
    >
      {children}
    </DashboardShell>
  );
}

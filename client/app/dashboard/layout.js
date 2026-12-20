import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { AiAssistantWidget } from "@/components/chat/AiAssistantWidget";

const CUSTOMER_NAV = [
  { href: "/dashboard", label: "Overview", icon: "dashboard", exact: true },
  { href: "/dashboard/request-pickup", label: "Request Pickup", icon: "add" },
  { href: "/dashboard/requests", label: "My Requests", icon: "requests" },
  { href: "/dashboard/payments", label: "Payments", icon: "payments" },
  { href: "/dashboard/profile", label: "Profile", icon: "profile" },
];

export default async function CustomerDashboardLayout({ children }) {
  const session = await requireAuth([ROLES.CUSTOMER]);

  return (
    <>
      <DashboardShell
        role={ROLES.CUSTOMER}
        portalTitle="Customer Dashboard"
        user={session.user}
        navItems={CUSTOMER_NAV}
      >
        {children}
      </DashboardShell>
      <AiAssistantWidget />
    </>
  );
}

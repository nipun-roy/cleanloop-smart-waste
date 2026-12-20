"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ClipboardList,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PackageCheck,
  PlusCircle,
  Recycle,
  Truck,
  User,
  Users,
  X,
} from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { clearCachedToken } from "@/lib/api";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { cn } from "@/lib/utils";

const ICONS = {
  dashboard: LayoutDashboard,
  add: PlusCircle,
  requests: ClipboardList,
  payments: CreditCard,
  profile: User,
  truck: Truck,
  sorting: PackageCheck,
  categories: FolderKanban,
  operators: Users,
  areas: MapPin,
};

export function DashboardShell({
  role = "CUSTOMER",
  portalTitle = "Customer Portal",
  user,
  navItems = [],
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const profileHref =
    role === "ADMIN"
      ? "/admin/profile"
      : role === "OPERATOR"
        ? "/operator/profile"
        : "/dashboard/profile";

  const initials = (user?.name || user?.email || "CL")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleLogout() {
    clearCachedToken();
    await signOut();
    toast.success("Signed out successfully");
    router.replace("/login");
    router.refresh();
  }

  function renderNavLinks(onClickItem) {
    return (
      <nav className="flex flex-1 flex-col gap-1 p-3" aria-label={`${role} navigation`}>
        {navItems.map((item) => {
          const Icon = ICONS[item.icon] || LayoutDashboard;
          const isActive =
            item.exact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClickItem}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors duration-100",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Recycle className="h-4 w-4" />
            </span>
            <span className="font-heading text-lg font-bold text-foreground">
              CycleLedger
            </span>
          </Link>
        </div>

        {renderNavLinks(undefined)}

        <div className="border-t border-sidebar-border p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col border-r border-sidebar-border bg-sidebar">
            <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <Recycle className="h-4 w-4" />
                </span>
                <span className="font-heading text-base font-bold">CycleLedger</span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavLinks(() => setMobileOpen(false))}
            <div className="border-t border-sidebar-border p-3">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="font-heading text-base font-bold text-foreground sm:text-lg">
              {portalTitle}
            </span>
            <span
              className={cn(
                "rounded px-2 py-0.5 font-mono text-[11px] font-semibold",
                role === "ADMIN"
                  ? "bg-secondary text-secondary-foreground"
                  : role === "OPERATOR"
                    ? "bg-warning-container text-on-warning-container"
                    : "bg-surface-variant text-primary"
              )}
            >
              {role}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href={profileHref}
              title="Edit Profile"
              className="flex items-center gap-2.5 rounded-md px-1.5 py-1 transition-colors hover:bg-muted"
            >
              {user?.image && !imgError ? (
                <img
                  src={user.image}
                  alt={user.name || "Profile photo"}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-8 w-8 rounded-full border border-border object-cover"
                />
              ) : (
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {initials}
                </span>
              )}
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-none text-foreground">
                  {user?.name || "CycleLedger User"}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {user?.email}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 lg:p-6 lg:pb-24">{children}</main>
      </div>
    </div>
  );
}

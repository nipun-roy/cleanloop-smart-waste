"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Bell,
  CheckCheck,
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
import { apiFetch, clearCachedToken } from "@/lib/api";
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
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);

  useEffect(() => {
    apiFetch("/notifications?limit=15", { cacheTtlMs: 0 })
      .then((res) => {
        setNotifications(res.notifications || []);
        setUnreadCount(res.unreadCount || 0);
      })
      .catch(() => {});
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  async function handleMarkAllRead() {
    try {
      await apiFetch("/notifications/read-all", { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {}
  }

  async function handleNotificationClick(n) {
    if (!n.isRead) {
      apiFetch(`/notifications/${n._id}/read`, { method: "PATCH" }).catch(() => {});
      setNotifications((prev) =>
        prev.map((item) =>
          item._id === n._id ? { ...item, isRead: true } : item
        )
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    }
    setNotifOpen(false);
    if (n.link) {
      router.push(n.link);
    }
  }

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
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 font-mono text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-lg border border-border bg-card shadow-xl">
                  <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                    <span className="text-xs font-bold text-foreground">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 divide-y divide-border overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-center text-xs text-muted-foreground">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n._id}
                          type="button"
                          onClick={() => handleNotificationClick(n)}
                          className={cn(
                            "block w-full px-4 py-3 text-left transition-colors hover:bg-muted",
                            !n.isRead && "bg-surface-variant/40"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-semibold text-foreground">
                              {n.title}
                            </p>
                            {!n.isRead && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {n.message}
                          </p>
                          <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                            {n.createdAt
                              ? new Date(n.createdAt).toLocaleString()
                              : ""}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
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

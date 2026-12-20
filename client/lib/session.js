import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export async function getServerSession() {
  const hdrs = await headers();
  return auth.api.getSession({ headers: hdrs });
}

export async function requireAuth(allowedRoles = []) {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.isActive === false) {
    redirect("/forbidden");
  }

  const role = session.user.role || "CUSTOMER";
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    redirect("/forbidden");
  }

  return session;
}

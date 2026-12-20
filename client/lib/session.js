import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "./auth";
import {
  ensureMongoConnected,
  isTopologyClosedError,
  resetMongoClient,
} from "./mongodb";

export async function getServerSession() {
  const hdrs = await headers();

  try {
    await ensureMongoConnected();
    return await getAuth().api.getSession({ headers: hdrs });
  } catch (err) {
    if (isTopologyClosedError(err)) {
      await resetMongoClient();
      await ensureMongoConnected();
      return await getAuth().api.getSession({ headers: hdrs });
    }
    throw err;
  }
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

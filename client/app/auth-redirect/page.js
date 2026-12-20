import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";
import { getDashboardPath } from "@/lib/constants";

export default async function AuthRedirectPage() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/login");
  }
  if (session.user.isActive === false) {
    redirect("/forbidden");
  }
  redirect(getDashboardPath(session.user.role || "CUSTOMER"));
}

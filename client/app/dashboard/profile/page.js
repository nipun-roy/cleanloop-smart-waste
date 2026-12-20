import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default async function CustomerProfilePage() {
  const session = await requireAuth([ROLES.CUSTOMER]);
  return <ProfileEditor initialUser={session.user} showServiceArea />;
}

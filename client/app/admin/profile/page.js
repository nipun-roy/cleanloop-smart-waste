import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default async function AdminProfilePage() {
  const session = await requireAuth([ROLES.ADMIN]);
  return <ProfileEditor initialUser={session.user} showServiceArea={false} />;
}

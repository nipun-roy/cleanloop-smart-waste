import { requireAuth } from "@/lib/session";
import { ROLES } from "@/lib/constants";
import { ProfileEditor } from "@/components/dashboard/ProfileEditor";

export default async function OperatorProfilePage() {
  const session = await requireAuth([ROLES.OPERATOR]);
  return <ProfileEditor initialUser={session.user} showServiceArea={false} />;
}

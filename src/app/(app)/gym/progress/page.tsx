import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { getExercises } from "@/actions/gym";
import { PageHeader } from "@/components/shared/page-header";
import { ProgressView } from "@/components/gym/progress-view";

export default async function ProgressPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;

  if (!profileId) {
    redirect("/");
  }

  const exercises = await getExercises(profileId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Progress"
        description="Track your progressive overload"
      />
      <ProgressView exercises={exercises} userId={profileId} />
    </div>
  );
}

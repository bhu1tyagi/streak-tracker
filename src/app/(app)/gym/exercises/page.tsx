import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Dumbbell } from "lucide-react";

import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { getExercises } from "@/actions/gym";
import { PageHeader } from "@/components/shared/page-header";
import { ExerciseLibrary } from "@/components/gym/exercise-library";

export default async function ExercisesPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;

  if (!profileId) {
    redirect("/");
  }

  const exercises = await getExercises(profileId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exercise Library"
        description="Browse and manage exercises"
      />
      <ExerciseLibrary exercises={exercises} userId={profileId} />
    </div>
  );
}

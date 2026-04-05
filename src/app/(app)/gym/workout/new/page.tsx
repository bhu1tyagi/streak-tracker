import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { getExercises } from "@/actions/gym";
import { WorkoutSession } from "@/components/gym/workout-session";

export default async function NewWorkoutPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;

  if (!profileId) {
    redirect("/");
  }

  const exercises = await getExercises(profileId);

  return (
    <div className="mx-auto max-w-2xl">
      <WorkoutSession exercises={exercises} userId={profileId} />
    </div>
  );
}

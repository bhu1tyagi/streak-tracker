import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ProfilePicker } from "@/components/profile/profile-picker";
import { getProfiles } from "@/actions/profiles";
import { PROFILE_COOKIE_NAME } from "@/lib/constants";

export default async function HomePage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;

  if (profileId) {
    redirect("/dashboard");
  }

  const profiles = await getProfiles();

  return <ProfilePicker profiles={profiles} />;
}

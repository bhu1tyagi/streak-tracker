import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getProfile } from "@/actions/profiles";
import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { PageHeader } from "@/components/shared/page-header";
import { SettingsForm } from "./settings-form";

export default async function SettingsPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;

  if (!profileId) {
    redirect("/");
  }

  const profile = await getProfile(profileId);

  if (!profile) {
    redirect("/");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage your profile and preferences"
      />

      <SettingsForm profile={profile} />
    </div>
  );
}

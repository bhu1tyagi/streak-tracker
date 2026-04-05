import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { getProfile } from "@/actions/profiles";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { BottomNav } from "@/components/layout/bottom-nav";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
    <div className="flex h-dvh overflow-hidden">
      {/* Sidebar - desktop only */}
      <div className="hidden md:flex">
        <Sidebar profile={profile} />
      </div>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header profile={profile} />

        <main className="flex-1 overflow-auto p-4 pb-20 md:p-6 md:pb-6">
          {children}
        </main>
      </div>

      {/* Bottom nav - mobile only */}
      <BottomNav />
    </div>
  );
}

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { getProfile } from "@/actions/profiles";
import { getWeightHistory } from "@/actions/diet";
import { PageHeader } from "@/components/shared/page-header";
import { WeightChart } from "@/components/diet/weight-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { WeightLogForm } from "./weight-log-form";

export default async function WeightPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;
  if (!profileId) redirect("/");

  const profile = await getProfile(profileId);
  if (!profile) redirect("/");

  const weightHistory = await getWeightHistory(profileId, 365);

  const weights = weightHistory.map((w) => w.weight_kg);
  const currentWeight = weights.length > 0 ? weights[weights.length - 1] : null;
  const lowestWeight = weights.length > 0 ? Math.min(...weights) : null;
  const highestWeight = weights.length > 0 ? Math.max(...weights) : null;
  const avgWeight =
    weights.length > 0
      ? Math.round((weights.reduce((a, b) => a + b, 0) / weights.length) * 10) /
        10
      : null;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Weight Tracking"
        description="Monitor your weight over time"
        action={
          <Link href="/diet">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="size-4" />
              Back
            </Button>
          </Link>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Current", value: currentWeight ? `${currentWeight} kg` : "--" },
          { label: "Lowest", value: lowestWeight ? `${lowestWeight} kg` : "--" },
          { label: "Highest", value: highestWeight ? `${highestWeight} kg` : "--" },
          { label: "Average", value: avgWeight ? `${avgWeight} kg` : "--" },
        ].map((stat) => (
          <Card key={stat.label} size="sm">
            <CardContent className="py-3 text-center">
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-lg font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Weight History</CardTitle>
        </CardHeader>
        <CardContent>
          <WeightChart
            data={weightHistory.map((w) => ({
              log_date: w.log_date,
              weight_kg: w.weight_kg,
            }))}
          />
        </CardContent>
      </Card>

      {/* Log Form */}
      <Card>
        <CardHeader>
          <CardTitle>Log Weight</CardTitle>
        </CardHeader>
        <CardContent>
          <WeightLogForm userId={profileId} />
        </CardContent>
      </Card>
    </div>
  );
}

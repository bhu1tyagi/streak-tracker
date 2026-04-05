import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import { getProfile } from "@/actions/profiles";
import { getMeals, getDailyMacros, getWeightHistory } from "@/actions/diet";
import { PageHeader } from "@/components/shared/page-header";
import { MacroRings } from "@/components/diet/macro-rings";
import { MealCard } from "@/components/diet/meal-card";
import { WeightChart } from "@/components/diet/weight-chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Scale } from "lucide-react";
import type { MealType } from "@/types/database";

const mealTypeOrder: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

export default async function DietPage() {
  const cookieStore = await cookies();
  const profileId = cookieStore.get(PROFILE_COOKIE_NAME)?.value;
  if (!profileId) redirect("/");

  const profile = await getProfile(profileId);
  if (!profile) redirect("/");

  const today = new Date().toISOString().split("T")[0];

  const [meals, macros, weightHistory] = await Promise.all([
    getMeals(profileId, today),
    getDailyMacros(profileId, today),
    getWeightHistory(profileId, 30),
  ]);

  const goals = {
    calories: profile.daily_calorie_goal ?? 2000,
    protein: profile.daily_protein_goal_g ?? 150,
    carbs: profile.daily_carbs_goal_g ?? 250,
    fat: profile.daily_fat_goal_g ?? 65,
  };

  // Group meals by type
  const mealsByType = mealTypeOrder
    .map((type) => ({
      type,
      meals: meals.filter((m) => m.meal_type === type),
    }))
    .filter((group) => group.meals.length > 0);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Diet"
        description="Track your nutrition and weight"
        action={
          <div className="flex gap-2">
            <Link href="/diet/weight">
              <Button variant="outline" size="sm">
                <Scale className="size-4" />
                Weight
              </Button>
            </Link>
            <Link href="/diet/log">
              <Button size="sm">
                <Plus className="size-4" />
                Log Meal
              </Button>
            </Link>
          </div>
        }
      />

      {/* Macro Rings */}
      <Card>
        <CardHeader>
          <CardTitle>Today&apos;s Nutrition</CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center">
          <MacroRings current={macros} goals={goals} />
        </CardContent>
      </Card>

      {/* Meals */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Today&apos;s Meals</h2>
        {mealsByType.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-sm text-muted-foreground">
                No meals logged today.{" "}
                <Link href="/diet/log" className="text-primary hover:underline">
                  Log your first meal
                </Link>
              </p>
            </CardContent>
          </Card>
        ) : (
          mealsByType.map((group) =>
            group.meals.map((meal) => (
              <MealCard key={meal.id} meal={meal} />
            ))
          )
        )}
      </div>

      {/* Weight Chart */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Weight Trend</CardTitle>
          <Link href="/diet/weight">
            <Button variant="ghost" size="xs">
              View All
            </Button>
          </Link>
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
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, Trash2, ArrowLeft } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/shared/page-header";
import { FoodSearch } from "@/components/diet/food-search";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { logMeal } from "@/actions/diet";
import { PROFILE_COOKIE_NAME } from "@/lib/constants";
import type { MealType } from "@/types/database";

interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  servings: number;
}

const mealTypes: { value: MealType; label: string; icon: string }[] = [
  { value: "breakfast", label: "Breakfast", icon: "🌅" },
  { value: "lunch", label: "Lunch", icon: "☀️" },
  { value: "dinner", label: "Dinner", icon: "🌙" },
  { value: "snack", label: "Snack", icon: "🍪" },
];

export default function LogMealPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [mealType, setMealType] = useState<MealType>("breakfast");
  const [items, setItems] = useState<FoodItem[]>([]);
  const [showManual, setShowManual] = useState(false);

  // Manual entry state
  const [manualName, setManualName] = useState("");
  const [manualCalories, setManualCalories] = useState("");
  const [manualProtein, setManualProtein] = useState("");
  const [manualCarbs, setManualCarbs] = useState("");
  const [manualFat, setManualFat] = useState("");

  function handleFoodSelect(food: {
    name: string;
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  }) {
    setItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: food.name,
        calories: food.calories,
        protein_g: food.protein_g,
        carbs_g: food.carbs_g,
        fat_g: food.fat_g,
        servings: 1,
      },
    ]);
  }

  function handleManualAdd() {
    if (!manualName.trim()) return;
    setItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: manualName.trim(),
        calories: parseFloat(manualCalories) || 0,
        protein_g: parseFloat(manualProtein) || 0,
        carbs_g: parseFloat(manualCarbs) || 0,
        fat_g: parseFloat(manualFat) || 0,
        servings: 1,
      },
    ]);
    setManualName("");
    setManualCalories("");
    setManualProtein("");
    setManualCarbs("");
    setManualFat("");
    setShowManual(false);
  }

  function updateServings(id: string, delta: number) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, servings: Math.max(0.5, item.servings + delta) }
          : item
      )
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  const totals = items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.calories * item.servings,
      protein: acc.protein + item.protein_g * item.servings,
      carbs: acc.carbs + item.carbs_g * item.servings,
      fat: acc.fat + item.fat_g * item.servings,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  function handleSave() {
    const profileId = document.cookie
      .split("; ")
      .find((c) => c.startsWith(`${PROFILE_COOKIE_NAME}=`))
      ?.split("=")[1];

    if (!profileId || items.length === 0) return;

    startTransition(async () => {
      await logMeal({
        user_id: profileId,
        meal_type: mealType,
        meal_date: new Date().toISOString().split("T")[0],
        items: items.map((item) => ({
          custom_name: item.name,
          servings: item.servings,
          calories: Math.round(item.calories * item.servings),
          protein_g: Math.round(item.protein_g * item.servings * 10) / 10,
          carbs_g: Math.round(item.carbs_g * item.servings * 10) / 10,
          fat_g: Math.round(item.fat_g * item.servings * 10) / 10,
        })),
      });
      router.push("/diet");
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Log Meal"
        action={
          <Link href="/diet">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="size-4" />
              Back
            </Button>
          </Link>
        }
      />

      {/* Meal Type Selector */}
      <div className="flex gap-2">
        {mealTypes.map((mt) => (
          <Button
            key={mt.value}
            variant={mealType === mt.value ? "default" : "outline"}
            size="sm"
            onClick={() => setMealType(mt.value)}
            className="flex-1 gap-1"
          >
            <span>{mt.icon}</span>
            <span className="hidden sm:inline">{mt.label}</span>
          </Button>
        ))}
      </div>

      {/* Food Search */}
      <div className="space-y-2">
        <Label>Search Foods</Label>
        <FoodSearch onSelect={handleFoodSelect} />
      </div>

      {/* Manual Entry Toggle */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowManual(!showManual)}
        >
          <Plus className="size-4" />
          Manual Entry
        </Button>

        <AnimatePresence>
          {showManual && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <Card className="mt-2">
                <CardContent className="space-y-3 pt-4">
                  <div>
                    <Label>Food Name</Label>
                    <Input
                      value={manualName}
                      onChange={(e) => setManualName(e.target.value)}
                      placeholder="e.g. Chicken breast"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div>
                      <Label>Calories</Label>
                      <Input
                        type="number"
                        value={manualCalories}
                        onChange={(e) => setManualCalories(e.target.value)}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label>Protein (g)</Label>
                      <Input
                        type="number"
                        value={manualProtein}
                        onChange={(e) => setManualProtein(e.target.value)}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label>Carbs (g)</Label>
                      <Input
                        type="number"
                        value={manualCarbs}
                        onChange={(e) => setManualCarbs(e.target.value)}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label>Fat (g)</Label>
                      <Input
                        type="number"
                        value={manualFat}
                        onChange={(e) => setManualFat(e.target.value)}
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <Button onClick={handleManualAdd} size="sm">
                    Add Item
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Items List */}
      {items.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Items ({items.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center justify-between gap-3 rounded-lg border p-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium capitalize">
                      {item.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {Math.round(item.calories * item.servings)} kcal | P:{" "}
                      {Math.round(item.protein_g * item.servings)}g | C:{" "}
                      {Math.round(item.carbs_g * item.servings)}g | F:{" "}
                      {Math.round(item.fat_g * item.servings)}g
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon-xs"
                      onClick={() => updateServings(item.id, -0.5)}
                    >
                      <Minus className="size-3" />
                    </Button>
                    <span className="w-8 text-center text-sm">
                      {item.servings}
                    </span>
                    <Button
                      variant="outline"
                      size="icon-xs"
                      onClick={() => updateServings(item.id, 0.5)}
                    >
                      <Plus className="size-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => removeItem(item.id)}
                    >
                      <Trash2 className="size-3 text-muted-foreground" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Totals */}
            <div className="rounded-lg bg-muted/50 p-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Total</span>
                <span className="font-semibold">
                  {Math.round(totals.calories)} kcal
                </span>
              </div>
              <div className="mt-1 flex gap-4 text-xs text-muted-foreground">
                <span>Protein: {Math.round(totals.protein)}g</span>
                <span>Carbs: {Math.round(totals.carbs)}g</span>
                <span>Fat: {Math.round(totals.fat)}g</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Save Button */}
      <Button
        onClick={handleSave}
        disabled={isPending || items.length === 0}
        className="w-full"
        size="lg"
      >
        {isPending ? "Saving..." : "Save Meal"}
      </Button>
    </div>
  );
}

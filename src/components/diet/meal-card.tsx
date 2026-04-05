"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sun, Moon, Cookie, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { deleteMeal } from "@/actions/diet";
import type { Meal, MealType } from "@/types/database";

interface MealCardProps {
  meal: Meal;
}

const mealIcons: Record<MealType, React.ReactNode> = {
  breakfast: <Sun className="size-4 text-amber-500" />,
  lunch: <Sun className="size-4 text-yellow-500" />,
  dinner: <Moon className="size-4 text-indigo-400" />,
  snack: <Cookie className="size-4 text-orange-400" />,
};

const mealLabels: Record<MealType, string> = {
  breakfast: "Breakfast",
  lunch: "Lunch",
  dinner: "Dinner",
  snack: "Snack",
};

export function MealCard({ meal }: MealCardProps) {
  const [deleting, setDeleting] = useState(false);

  const items = meal.meal_items ?? [];
  const totalCalories = items.reduce((sum, item) => sum + item.calories, 0);

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteMeal(meal.id);
    } catch {
      setDeleting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card size="sm">
        <CardHeader className="flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            {mealIcons[meal.meal_type]}
            <CardTitle>{mealLabels[meal.meal_type]}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">
              {Math.round(totalCalories)} kcal
            </span>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={handleDelete}
              disabled={deleting}
            >
              <Trash2 className="size-3.5 text-muted-foreground" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <p className="text-xs text-muted-foreground">No items logged</p>
          ) : (
            <ul className="space-y-1">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-muted-foreground">
                    {item.custom_name ?? "Food item"}
                    {item.servings !== 1 && (
                      <span className="ml-1">x{item.servings}</span>
                    )}
                  </span>
                  <span className="font-medium">
                    {Math.round(item.calories)} kcal
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

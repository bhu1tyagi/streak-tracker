"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Meal, MealType, WeightLog } from "@/types/database";

export async function logMeal(data: {
  user_id: string;
  meal_type: MealType;
  meal_date: string;
  items: {
    food_id?: string;
    custom_name?: string;
    servings: number;
    calories: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
  }[];
}): Promise<Meal> {
  const supabase = await createClient();

  const { data: meal, error: mealError } = await supabase
    .from("meals")
    .insert({
      user_id: data.user_id,
      meal_type: data.meal_type,
      meal_date: data.meal_date,
    })
    .select()
    .single();

  if (mealError) throw mealError;

  if (data.items.length > 0) {
    const mealItems = data.items.map((item) => ({
      meal_id: meal.id,
      food_id: item.food_id || null,
      custom_name: item.custom_name || null,
      servings: item.servings,
      calories: item.calories,
      protein_g: item.protein_g,
      carbs_g: item.carbs_g,
      fat_g: item.fat_g,
    }));

    const { error: itemsError } = await supabase
      .from("meal_items")
      .insert(mealItems);

    if (itemsError) throw itemsError;
  }

  // Award XP for logging a meal
  await supabase.rpc("award_xp", {
    p_user_id: data.user_id,
    p_amount: 5,
    p_source: "meal_log",
    p_source_id: meal.id,
    p_description: "Logged a meal",
  });

  revalidatePath("/diet");
  return meal;
}

export async function getMeals(
  userId: string,
  date: string
): Promise<Meal[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("meals")
    .select("*, meal_items(*)")
    .eq("user_id", userId)
    .eq("meal_date", date)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getDailyMacros(
  userId: string,
  date: string
): Promise<{ calories: number; protein: number; carbs: number; fat: number }> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("meal_items")
    .select("calories, protein_g, carbs_g, fat_g, meal:meals!inner(user_id, meal_date)")
    .eq("meal.user_id", userId)
    .eq("meal.meal_date", date);

  if (error) throw error;

  const totals = (data ?? []).reduce(
    (acc, item) => ({
      calories: acc.calories + (item.calories || 0),
      protein: acc.protein + (item.protein_g || 0),
      carbs: acc.carbs + (item.carbs_g || 0),
      fat: acc.fat + (item.fat_g || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return totals;
}

export async function logWeight(
  userId: string,
  weight_kg: number,
  body_fat_pct?: number
): Promise<WeightLog> {
  const supabase = await createClient();
  const today = new Date().toISOString().split("T")[0];

  // Upsert for today
  const { data: existing } = await supabase
    .from("weight_logs")
    .select("id")
    .eq("user_id", userId)
    .eq("log_date", today)
    .single();

  if (existing) {
    const { data, error } = await supabase
      .from("weight_logs")
      .update({
        weight_kg,
        body_fat_pct: body_fat_pct ?? null,
      })
      .eq("id", existing.id)
      .select()
      .single();

    if (error) throw error;
    revalidatePath("/diet");
    revalidatePath("/diet/weight");
    return data;
  }

  const { data, error } = await supabase
    .from("weight_logs")
    .insert({
      user_id: userId,
      weight_kg,
      body_fat_pct: body_fat_pct ?? null,
      log_date: today,
    })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/diet");
  revalidatePath("/diet/weight");
  return data;
}

export async function getWeightHistory(
  userId: string,
  days: number = 30
): Promise<WeightLog[]> {
  const supabase = await createClient();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data, error } = await supabase
    .from("weight_logs")
    .select("*")
    .eq("user_id", userId)
    .gte("log_date", startDate.toISOString().split("T")[0])
    .order("log_date", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function searchFoods(query: string, userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("foods")
    .select("*")
    .or(`is_global.eq.true,user_id.eq.${userId}`)
    .ilike("name", `%${query}%`)
    .limit(20);

  if (error) throw error;
  return data ?? [];
}

export async function deleteMeal(mealId: string) {
  const supabase = await createClient();

  await supabase.from("meal_items").delete().eq("meal_id", mealId);
  await supabase.from("meals").delete().eq("id", mealId);

  revalidatePath("/diet");
}

"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import type { Profile } from "@/types/database";

export async function getProfiles(): Promise<Profile[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data ?? [];
}

export async function getProfile(id: string): Promise<Profile | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .single();

  if (error) return null;
  return data;
}

export async function createProfile(formData: {
  name: string;
  display_name: string;
  avatar_emoji: string;
  avatar_color: string;
}): Promise<Profile> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .insert({
      name: formData.name.toLowerCase().replace(/\s+/g, "_"),
      display_name: formData.display_name,
      avatar_emoji: formData.avatar_emoji,
      avatar_color: formData.avatar_color,
    })
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/");
  return data;
}

export async function updateProfile(
  id: string,
  updates: Partial<Pick<Profile, "display_name" | "avatar_emoji" | "avatar_color" | "daily_water_goal_ml" | "daily_calorie_goal" | "daily_protein_goal_g" | "daily_carbs_goal_g" | "daily_fat_goal_g">>
): Promise<Profile> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  revalidatePath("/");
  return data;
}

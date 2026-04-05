-- 00001_profiles.sql
-- User profiles table

CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    avatar_emoji TEXT NOT NULL DEFAULT '💪',
    avatar_color TEXT NOT NULL DEFAULT '#8b5cf6',
    level INTEGER NOT NULL DEFAULT 1,
    total_xp INTEGER NOT NULL DEFAULT 0,
    daily_water_goal_ml INTEGER NOT NULL DEFAULT 2500,
    daily_calorie_goal INTEGER,
    daily_protein_goal_g INTEGER,
    daily_carbs_goal_g INTEGER,
    daily_fat_goal_g INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

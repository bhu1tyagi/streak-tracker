-- 00002_habits_streaks.sql
-- Habits, check-ins, and streaks

CREATE TABLE public.habits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN ('gym', 'work', 'diet', 'hydration', 'skin_care', 'custom')),
    icon TEXT NOT NULL DEFAULT 'target',
    color TEXT NOT NULL DEFAULT '#8b5cf6',
    frequency TEXT NOT NULL CHECK (frequency IN ('daily', 'weekdays', 'weekends', 'custom')),
    custom_days INT[],
    target_per_day INT NOT NULL DEFAULT 1,
    unit TEXT,
    is_archived BOOLEAN NOT NULL DEFAULT false,
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_habits_user_id ON public.habits(user_id);

CREATE TABLE public.habit_check_ins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    check_in_date DATE NOT NULL,
    value INT NOT NULL DEFAULT 1,
    notes TEXT,
    UNIQUE (habit_id, check_in_date)
);

CREATE INDEX idx_habit_check_ins_habit_date ON public.habit_check_ins(habit_id, check_in_date DESC);
CREATE INDEX idx_habit_check_ins_user_date ON public.habit_check_ins(user_id, check_in_date DESC);

CREATE TABLE public.streaks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE UNIQUE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    current_streak INT NOT NULL DEFAULT 0,
    longest_streak INT NOT NULL DEFAULT 0,
    last_check_in_date DATE,
    streak_start_date DATE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_streaks_user_id ON public.streaks(user_id);

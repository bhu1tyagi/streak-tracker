-- 00009_views_indexes.sql
-- Views and additional composite indexes

-- =============================================================================
-- View: daily_macro_summary
-- Aggregates meal items per user per day
-- =============================================================================
CREATE OR REPLACE VIEW public.daily_macro_summary AS
SELECT
    m.user_id,
    m.meal_date,
    COALESCE(SUM(mi.calories), 0) AS total_calories,
    COALESCE(SUM(mi.protein_g), 0) AS total_protein,
    COALESCE(SUM(mi.carbs_g), 0) AS total_carbs,
    COALESCE(SUM(mi.fat_g), 0) AS total_fat,
    COUNT(DISTINCT m.id) AS meal_count
FROM public.meals m
LEFT JOIN public.meal_items mi ON mi.meal_id = m.id
GROUP BY m.user_id, m.meal_date;

-- =============================================================================
-- View: user_streak_summary
-- Summarises streak data per user across all their habits
-- =============================================================================
CREATE OR REPLACE VIEW public.user_streak_summary AS
SELECT
    h.user_id,
    COUNT(h.id) AS total_habits,
    COALESCE(SUM(CASE WHEN s.current_streak > 0 THEN 1 ELSE 0 END), 0) AS total_current_streaks,
    COALESCE(MAX(s.current_streak), 0) AS best_current_streak,
    COALESCE(MAX(s.longest_streak), 0) AS best_ever_streak,
    COALESCE(SUM(
        CASE WHEN s.last_check_in_date = CURRENT_DATE THEN 1 ELSE 0 END
    ), 0) AS completed_today
FROM public.habits h
LEFT JOIN public.streaks s ON s.habit_id = h.id
WHERE h.is_archived = false
GROUP BY h.user_id;

-- =============================================================================
-- Additional composite indexes for common query patterns
-- =============================================================================

-- Habits: user's active habits sorted by order
CREATE INDEX idx_habits_user_active_sort
    ON public.habits(user_id, sort_order)
    WHERE is_archived = false;

-- Todos: user's pending/active tasks ordered by priority and due date
CREATE INDEX idx_todos_user_active_priority
    ON public.todos(user_id, priority, due_date)
    WHERE status IN ('pending', 'in_progress');

-- Meals: lookup by user + date + type
CREATE INDEX idx_meals_user_date_type
    ON public.meals(user_id, meal_date, meal_type);

-- Workouts: recent completed workouts per user
CREATE INDEX idx_workouts_user_completed
    ON public.workouts(user_id, completed_at DESC)
    WHERE completed_at IS NOT NULL;

-- Hydration daily: quick goal-met lookups
CREATE INDEX idx_hydration_daily_goal_met
    ON public.hydration_daily(user_id, log_date)
    WHERE goal_met = true;

-- XP events: recent events per user
CREATE INDEX idx_xp_events_user_source
    ON public.xp_events(user_id, source, created_at DESC);

-- Personal records: lookup by user + exercise
CREATE INDEX idx_personal_records_user_exercise
    ON public.personal_records(user_id, exercise_id, record_type);

-- Weight logs: trending data per user
CREATE INDEX idx_weight_logs_user_trend
    ON public.weight_logs(user_id, log_date ASC);

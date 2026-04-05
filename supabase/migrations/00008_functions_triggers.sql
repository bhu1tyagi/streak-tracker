-- 00008_functions_triggers.sql
-- PostgreSQL functions and triggers

-- =============================================================================
-- 1. update_updated_at() — auto-set updated_at on row modification
-- =============================================================================
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER trg_habits_updated_at
    BEFORE UPDATE ON public.habits
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER trg_todos_updated_at
    BEFORE UPDATE ON public.todos
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- =============================================================================
-- 2. recalculate_streak(p_habit_id UUID) — recompute current and longest streak
-- =============================================================================
CREATE OR REPLACE FUNCTION public.recalculate_streak(p_habit_id UUID)
RETURNS VOID AS $$
DECLARE
    v_user_id UUID;
    v_current_streak INT := 0;
    v_longest_streak INT := 0;
    v_run_length INT := 0;
    v_last_check_in DATE;
    v_streak_start DATE;
    v_prev_date DATE;
    v_rec RECORD;
BEGIN
    -- Get user_id for this habit
    SELECT user_id INTO v_user_id FROM public.habits WHERE id = p_habit_id;
    IF v_user_id IS NULL THEN
        RETURN;
    END IF;

    -- Iterate through all check-in dates in descending order
    FOR v_rec IN
        SELECT DISTINCT check_in_date
        FROM public.habit_check_ins
        WHERE habit_id = p_habit_id
        ORDER BY check_in_date DESC
    LOOP
        IF v_prev_date IS NULL THEN
            -- First record (most recent check-in)
            v_last_check_in := v_rec.check_in_date;
            v_run_length := 1;
            v_streak_start := v_rec.check_in_date;

            -- Current streak: only counts if last check-in is today or yesterday
            IF v_rec.check_in_date >= (CURRENT_DATE - INTERVAL '1 day')::DATE THEN
                v_current_streak := 1;
            END IF;
        ELSE
            IF v_prev_date - v_rec.check_in_date = 1 THEN
                -- Consecutive day
                v_run_length := v_run_length + 1;
                v_streak_start := v_rec.check_in_date;

                -- Still building current streak if it was active
                IF v_current_streak = v_run_length - 1 AND v_current_streak > 0 THEN
                    v_current_streak := v_run_length;
                END IF;
            ELSE
                -- Gap found: evaluate the completed run
                IF v_run_length > v_longest_streak THEN
                    v_longest_streak := v_run_length;
                END IF;
                v_run_length := 1;
                v_streak_start := v_rec.check_in_date;
            END IF;
        END IF;

        v_prev_date := v_rec.check_in_date;
    END LOOP;

    -- Final run check
    IF v_run_length > v_longest_streak THEN
        v_longest_streak := v_run_length;
    END IF;

    -- Ensure current streak doesn't exceed longest
    IF v_current_streak > v_longest_streak THEN
        v_longest_streak := v_current_streak;
    END IF;

    -- Determine streak_start_date for the current active streak
    IF v_current_streak > 0 AND v_last_check_in IS NOT NULL THEN
        v_streak_start := v_last_check_in - (v_current_streak - 1);
    ELSE
        v_streak_start := NULL;
    END IF;

    -- Upsert into streaks table
    INSERT INTO public.streaks (habit_id, user_id, current_streak, longest_streak, last_check_in_date, streak_start_date, updated_at)
    VALUES (p_habit_id, v_user_id, v_current_streak, v_longest_streak, v_last_check_in, v_streak_start, now())
    ON CONFLICT (habit_id) DO UPDATE SET
        current_streak = EXCLUDED.current_streak,
        longest_streak = EXCLUDED.longest_streak,
        last_check_in_date = EXCLUDED.last_check_in_date,
        streak_start_date = EXCLUDED.streak_start_date,
        updated_at = now();
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- 3. on_check_in_change() — trigger to recalculate streak on check-in changes
-- =============================================================================
CREATE OR REPLACE FUNCTION public.on_check_in_change()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'DELETE' THEN
        PERFORM public.recalculate_streak(OLD.habit_id);
        RETURN OLD;
    ELSE
        PERFORM public.recalculate_streak(NEW.habit_id);
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_habit_check_ins_streak
    AFTER INSERT OR DELETE ON public.habit_check_ins
    FOR EACH ROW EXECUTE FUNCTION public.on_check_in_change();

-- =============================================================================
-- 4. update_hydration_daily() — aggregate hydration logs into daily summary
-- =============================================================================
CREATE OR REPLACE FUNCTION public.update_hydration_daily()
RETURNS TRIGGER AS $$
DECLARE
    v_user_id UUID;
    v_log_date DATE;
    v_total INT;
    v_goal INT;
BEGIN
    IF TG_OP = 'DELETE' THEN
        v_user_id := OLD.user_id;
        v_log_date := OLD.log_date;
    ELSE
        v_user_id := NEW.user_id;
        v_log_date := NEW.log_date;
    END IF;

    -- Sum all logs for this user + date
    SELECT COALESCE(SUM(amount_ml), 0) INTO v_total
    FROM public.hydration_logs
    WHERE user_id = v_user_id AND log_date = v_log_date;

    -- Get user's daily water goal
    SELECT daily_water_goal_ml INTO v_goal
    FROM public.profiles
    WHERE id = v_user_id;

    v_goal := COALESCE(v_goal, 2500);

    -- Upsert into hydration_daily
    INSERT INTO public.hydration_daily (user_id, log_date, total_ml, goal_ml, goal_met)
    VALUES (v_user_id, v_log_date, v_total, v_goal, v_total >= v_goal)
    ON CONFLICT (user_id, log_date) DO UPDATE SET
        total_ml = EXCLUDED.total_ml,
        goal_ml = EXCLUDED.goal_ml,
        goal_met = EXCLUDED.goal_met;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_hydration_logs_daily
    AFTER INSERT OR UPDATE OR DELETE ON public.hydration_logs
    FOR EACH ROW EXECUTE FUNCTION public.update_hydration_daily();

-- =============================================================================
-- 5. award_xp() — grant XP to a user and update their profile total
-- =============================================================================
CREATE OR REPLACE FUNCTION public.award_xp(
    p_user_id UUID,
    p_amount INT,
    p_source TEXT,
    p_source_id UUID DEFAULT NULL,
    p_description TEXT DEFAULT NULL
)
RETURNS INT AS $$
DECLARE
    v_new_total INT;
BEGIN
    -- Insert XP event
    INSERT INTO public.xp_events (user_id, amount, source, source_id, description)
    VALUES (p_user_id, p_amount, p_source, p_source_id, p_description);

    -- Update profile total_xp and return new total
    UPDATE public.profiles
    SET total_xp = total_xp + p_amount
    WHERE id = p_user_id
    RETURNING total_xp INTO v_new_total;

    RETURN v_new_total;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- 6. update_workout_volume() — recalculate total_volume_kg when sets change
-- =============================================================================
CREATE OR REPLACE FUNCTION public.update_workout_volume()
RETURNS TRIGGER AS $$
DECLARE
    v_workout_id UUID;
    v_total NUMERIC(10,2);
BEGIN
    -- Determine the affected workout_exercise_id
    IF TG_OP = 'DELETE' THEN
        SELECT workout_id INTO v_workout_id
        FROM public.workout_exercises
        WHERE id = OLD.workout_exercise_id;
    ELSE
        SELECT workout_id INTO v_workout_id
        FROM public.workout_exercises
        WHERE id = NEW.workout_exercise_id;
    END IF;

    IF v_workout_id IS NULL THEN
        IF TG_OP = 'DELETE' THEN
            RETURN OLD;
        ELSE
            RETURN NEW;
        END IF;
    END IF;

    -- Recalculate total volume: sum of (weight_kg * reps) for all non-warmup sets
    SELECT COALESCE(SUM(es.weight_kg * es.reps), 0) INTO v_total
    FROM public.exercise_sets es
    JOIN public.workout_exercises we ON we.id = es.workout_exercise_id
    WHERE we.workout_id = v_workout_id
      AND es.is_warmup = false
      AND es.weight_kg IS NOT NULL
      AND es.reps IS NOT NULL;

    UPDATE public.workouts
    SET total_volume_kg = v_total
    WHERE id = v_workout_id;

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_exercise_sets_volume
    AFTER INSERT OR UPDATE OR DELETE ON public.exercise_sets
    FOR EACH ROW EXECUTE FUNCTION public.update_workout_volume();

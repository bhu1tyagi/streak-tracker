-- seed.sql
-- Seed data: achievements and global exercises

-- =============================================================================
-- ACHIEVEMENTS
-- =============================================================================

INSERT INTO public.achievements (name, description, icon, category, rarity, xp_reward, criteria_type, criteria_value, is_hidden) VALUES

-- Streak achievements
('First Flame', 'Maintain any habit streak for 3 days', '🔥', 'streak', 'common', 25, 'streak_any', 3, false),
('Week Warrior', 'Maintain any habit streak for 7 days', '⚔️', 'streak', 'common', 50, 'streak_any', 7, false),
('Fortnight Fighter', 'Maintain any habit streak for 14 days', '🛡️', 'streak', 'uncommon', 100, 'streak_any', 14, false),
('Monthly Master', 'Maintain any habit streak for 30 days', '👑', 'streak', 'rare', 200, 'streak_any', 30, false),
('Quarterly Champion', 'Maintain any habit streak for 90 days', '🏆', 'streak', 'epic', 500, 'streak_any', 90, false),
('Year of Iron', 'Maintain any habit streak for a full year', '💎', 'streak', 'legendary', 2000, 'streak_any', 365, false),
('Perfectionist', 'Complete ALL habits every day for a week', '✨', 'streak', 'rare', 300, 'streak_all', 7, false),
('Unstoppable', 'Complete ALL habits every day for 30 days', '🌟', 'streak', 'legendary', 1500, 'streak_all', 30, false),

-- Gym achievements
('First Rep', 'Complete your first workout', '💪', 'gym', 'common', 25, 'workouts_total', 1, false),
('Gym Rat', 'Complete 10 workouts', '🐀', 'gym', 'common', 50, 'workouts_total', 10, false),
('Iron Addict', 'Complete 50 workouts', '🏋️', 'gym', 'uncommon', 150, 'workouts_total', 50, false),
('PR Crusher', 'Set 10 personal records', '📈', 'gym', 'uncommon', 100, 'prs_total', 10, false),
('Volume King', 'Lift a total of 10,000 kg in a single workout', '👊', 'gym', 'rare', 200, 'workout_volume', 10000, false),
('Century Club', 'Complete 100 workouts', '💯', 'gym', 'epic', 500, 'workouts_total', 100, false),

-- Diet achievements
('Meal Logger', 'Log your first meal', '🍽️', 'diet', 'common', 25, 'meals_total', 1, false),
('Macro Tracker', 'Hit your macro targets for a day', '📊', 'diet', 'uncommon', 75, 'macro_target_hit', 1, false),
('Clean Week', 'Stay within calorie goal for 7 consecutive days', '🥗', 'diet', 'rare', 200, 'calorie_streak', 7, false),
('Protein King', 'Hit protein target for 30 days', '🥩', 'diet', 'rare', 200, 'protein_target_days', 30, false),

-- Hydration achievements
('First Sip', 'Log your first water intake', '💧', 'hydration', 'common', 10, 'water_logs_total', 1, false),
('Hydrated', 'Meet your daily water goal for the first time', '🚰', 'hydration', 'common', 25, 'water_goal_met', 1, false),
('Water Streak', 'Meet your water goal for 7 consecutive days', '🌊', 'hydration', 'uncommon', 75, 'water_goal_streak', 7, false),
('Aqua Master', 'Meet your water goal for 30 consecutive days', '🏊', 'hydration', 'rare', 200, 'water_goal_streak', 30, false),
('Ocean of Discipline', 'Meet your water goal 100 times total', '🌏', 'hydration', 'epic', 400, 'water_goal_total', 100, false),

-- General achievements
('Welcome Aboard', 'Create your profile', '🎉', 'general', 'common', 10, 'profile_created', 1, false),
('Night Owl', 'Check in to a habit after midnight', '🦉', 'general', 'common', 15, 'check_in_after_midnight', 1, false),
('Early Bird', 'Check in to a habit before 6am', '🐦', 'general', 'common', 15, 'check_in_before_6am', 1, false),
('Level 10', 'Reach level 10', '🔟', 'general', 'uncommon', 100, 'level_reached', 10, false),
('Level 25', 'Reach level 25', '🎖️', 'general', 'rare', 250, 'level_reached', 25, false),
('Level 50', 'Reach level 50', '🏅', 'general', 'epic', 500, 'level_reached', 50, false);


-- =============================================================================
-- GLOBAL EXERCISES (~50 common exercises)
-- =============================================================================

INSERT INTO public.exercises (name, muscle_group, secondary_muscles, exercise_type, is_global, user_id) VALUES

-- Chest
('Barbell Bench Press', 'chest', ARRAY['triceps', 'shoulders'], 'barbell', true, NULL),
('Incline Barbell Bench Press', 'chest', ARRAY['triceps', 'shoulders'], 'barbell', true, NULL),
('Decline Barbell Bench Press', 'chest', ARRAY['triceps'], 'barbell', true, NULL),
('Dumbbell Bench Press', 'chest', ARRAY['triceps', 'shoulders'], 'dumbbell', true, NULL),
('Incline Dumbbell Press', 'chest', ARRAY['triceps', 'shoulders'], 'dumbbell', true, NULL),
('Dumbbell Fly', 'chest', ARRAY['shoulders'], 'dumbbell', true, NULL),
('Cable Crossover', 'chest', ARRAY['shoulders'], 'cable', true, NULL),
('Push-up', 'chest', ARRAY['triceps', 'shoulders', 'abs'], 'bodyweight', true, NULL),
('Chest Dip', 'chest', ARRAY['triceps', 'shoulders'], 'bodyweight', true, NULL),
('Machine Chest Press', 'chest', ARRAY['triceps', 'shoulders'], 'machine', true, NULL),

-- Back
('Barbell Row', 'back', ARRAY['biceps', 'shoulders'], 'barbell', true, NULL),
('Deadlift', 'back', ARRAY['hamstrings', 'glutes', 'forearms'], 'barbell', true, NULL),
('Pull-up', 'back', ARRAY['biceps', 'forearms'], 'bodyweight', true, NULL),
('Chin-up', 'back', ARRAY['biceps'], 'bodyweight', true, NULL),
('Lat Pulldown', 'back', ARRAY['biceps'], 'cable', true, NULL),
('Seated Cable Row', 'back', ARRAY['biceps'], 'cable', true, NULL),
('Dumbbell Row', 'back', ARRAY['biceps'], 'dumbbell', true, NULL),
('T-Bar Row', 'back', ARRAY['biceps', 'shoulders'], 'barbell', true, NULL),

-- Shoulders
('Overhead Press', 'shoulders', ARRAY['triceps'], 'barbell', true, NULL),
('Dumbbell Shoulder Press', 'shoulders', ARRAY['triceps'], 'dumbbell', true, NULL),
('Lateral Raise', 'shoulders', ARRAY[]::TEXT[], 'dumbbell', true, NULL),
('Front Raise', 'shoulders', ARRAY[]::TEXT[], 'dumbbell', true, NULL),
('Face Pull', 'shoulders', ARRAY['back'], 'cable', true, NULL),
('Reverse Fly', 'shoulders', ARRAY['back'], 'dumbbell', true, NULL),
('Arnold Press', 'shoulders', ARRAY['triceps'], 'dumbbell', true, NULL),

-- Biceps
('Barbell Curl', 'biceps', ARRAY['forearms'], 'barbell', true, NULL),
('Dumbbell Curl', 'biceps', ARRAY['forearms'], 'dumbbell', true, NULL),
('Hammer Curl', 'biceps', ARRAY['forearms'], 'dumbbell', true, NULL),
('Preacher Curl', 'biceps', ARRAY[]::TEXT[], 'dumbbell', true, NULL),
('Cable Curl', 'biceps', ARRAY['forearms'], 'cable', true, NULL),

-- Triceps
('Tricep Pushdown', 'triceps', ARRAY[]::TEXT[], 'cable', true, NULL),
('Skull Crusher', 'triceps', ARRAY[]::TEXT[], 'barbell', true, NULL),
('Overhead Tricep Extension', 'triceps', ARRAY[]::TEXT[], 'dumbbell', true, NULL),
('Tricep Dip', 'triceps', ARRAY['chest', 'shoulders'], 'bodyweight', true, NULL),
('Close Grip Bench Press', 'triceps', ARRAY['chest', 'shoulders'], 'barbell', true, NULL),

-- Forearms
('Wrist Curl', 'forearms', ARRAY[]::TEXT[], 'dumbbell', true, NULL),
('Reverse Wrist Curl', 'forearms', ARRAY[]::TEXT[], 'dumbbell', true, NULL),

-- Quadriceps
('Barbell Squat', 'quadriceps', ARRAY['glutes', 'hamstrings'], 'barbell', true, NULL),
('Front Squat', 'quadriceps', ARRAY['glutes', 'abs'], 'barbell', true, NULL),
('Leg Press', 'quadriceps', ARRAY['glutes', 'hamstrings'], 'machine', true, NULL),
('Leg Extension', 'quadriceps', ARRAY[]::TEXT[], 'machine', true, NULL),
('Bulgarian Split Squat', 'quadriceps', ARRAY['glutes', 'hamstrings'], 'dumbbell', true, NULL),
('Goblet Squat', 'quadriceps', ARRAY['glutes'], 'dumbbell', true, NULL),

-- Hamstrings
('Romanian Deadlift', 'hamstrings', ARRAY['glutes', 'back'], 'barbell', true, NULL),
('Leg Curl', 'hamstrings', ARRAY[]::TEXT[], 'machine', true, NULL),
('Stiff-Leg Deadlift', 'hamstrings', ARRAY['glutes', 'back'], 'barbell', true, NULL),

-- Glutes
('Hip Thrust', 'glutes', ARRAY['hamstrings'], 'barbell', true, NULL),
('Cable Kickback', 'glutes', ARRAY['hamstrings'], 'cable', true, NULL),

-- Calves
('Standing Calf Raise', 'calves', ARRAY[]::TEXT[], 'machine', true, NULL),
('Seated Calf Raise', 'calves', ARRAY[]::TEXT[], 'machine', true, NULL),

-- Abs
('Plank', 'abs', ARRAY[]::TEXT[], 'bodyweight', true, NULL),
('Crunch', 'abs', ARRAY[]::TEXT[], 'bodyweight', true, NULL),
('Hanging Leg Raise', 'abs', ARRAY[]::TEXT[], 'bodyweight', true, NULL),
('Cable Woodchop', 'abs', ARRAY['shoulders'], 'cable', true, NULL),
('Ab Wheel Rollout', 'abs', ARRAY['shoulders'], 'bodyweight', true, NULL),

-- Cardio
('Treadmill Running', 'cardio', ARRAY[]::TEXT[], 'cardio', true, NULL),
('Stationary Bike', 'cardio', ARRAY['quadriceps'], 'cardio', true, NULL),
('Rowing Machine', 'cardio', ARRAY['back', 'biceps'], 'cardio', true, NULL),
('Elliptical', 'cardio', ARRAY['quadriceps', 'glutes'], 'cardio', true, NULL),
('Jump Rope', 'cardio', ARRAY['calves'], 'cardio', true, NULL);

-- 00006_hydration.sql
-- Hydration tracking

CREATE TABLE public.hydration_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    amount_ml INT NOT NULL,
    log_date DATE NOT NULL DEFAULT CURRENT_DATE,
    logged_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_hydration_logs_user_id ON public.hydration_logs(user_id);
CREATE INDEX idx_hydration_logs_user_date ON public.hydration_logs(user_id, log_date DESC);

CREATE TABLE public.hydration_daily (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    log_date DATE NOT NULL,
    total_ml INT NOT NULL DEFAULT 0,
    goal_ml INT NOT NULL DEFAULT 2500,
    goal_met BOOLEAN NOT NULL DEFAULT false,
    UNIQUE (user_id, log_date)
);

CREATE INDEX idx_hydration_daily_user_date ON public.hydration_daily(user_id, log_date DESC);

-- Add executing_bodies to public.kpis table to store assigned executing wings/offices
ALTER TABLE public.kpis ADD COLUMN IF NOT EXISTS executing_bodies text[] NOT NULL DEFAULT '{}';

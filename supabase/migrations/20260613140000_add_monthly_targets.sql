-- Migration to add monthly target columns to activities table
ALTER TABLE public.activities 
ADD COLUMN IF NOT EXISTS target_m1 numeric NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS target_m2 numeric NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS target_m3 numeric NOT NULL DEFAULT 0;

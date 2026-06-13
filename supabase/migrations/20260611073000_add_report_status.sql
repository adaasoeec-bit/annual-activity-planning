-- Add report_status and report_submitted_at columns to public.plans
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS report_status text NOT NULL DEFAULT 'draft';
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS report_submitted_at timestamptz;

-- Force PostgREST to reload its schema cache
NOTIFY pgrst, 'reload schema';

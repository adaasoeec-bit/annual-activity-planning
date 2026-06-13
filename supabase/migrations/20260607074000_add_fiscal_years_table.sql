-- Create fiscal_years table
CREATE TABLE public.fiscal_years (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fiscal_years TO authenticated;
GRANT ALL ON public.fiscal_years TO service_role;

-- Enable RLS
ALTER TABLE public.fiscal_years ENABLE ROW LEVEL SECURITY;

-- Define Policies (Select by authenticated, Write by system_admin)
CREATE POLICY "Read fiscal_years" ON public.fiscal_years FOR SELECT TO authenticated USING (true);
CREATE POLICY "Write fiscal_years ins" ON public.fiscal_years FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "Write fiscal_years upd" ON public.fiscal_years FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'system_admin')) WITH CHECK (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "Write fiscal_years del" ON public.fiscal_years FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'system_admin'));

-- Seed default fiscal years
INSERT INTO public.fiscal_years (name, is_active) VALUES
('2019 E.C. (2026/27)', true),
('2020 E.C. (2027/28)', false),
('2021 E.C. (2028/29)', false)
ON CONFLICT (name) DO NOTHING;

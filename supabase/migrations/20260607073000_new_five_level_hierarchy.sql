-- Drop old foreign keys first to allow dropping tables
ALTER TABLE IF EXISTS public.plans DROP CONSTRAINT IF EXISTS plans_goal_id_fkey;
ALTER TABLE IF EXISTS public.plans DROP CONSTRAINT IF EXISTS plans_objective_id_fkey;

-- Drop old objectives and goals tables
DROP TABLE IF EXISTS public.objectives CASCADE;
DROP TABLE IF EXISTS public.goals CASCADE;

-- 1. Create programs table (Level 1)
CREATE TABLE public.programs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  name text NOT NULL,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.programs TO authenticated;
GRANT ALL ON public.programs TO service_role;
ALTER TABLE public.programs ENABLE ROW LEVEL SECURITY;

-- 2. Create goals table (Level 2)
CREATE TABLE public.goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id uuid NOT NULL REFERENCES public.programs(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.goals TO authenticated;
GRANT ALL ON public.goals TO service_role;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

-- 3. Create objectives table (Level 3)
CREATE TABLE public.objectives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.objectives TO authenticated;
GRANT ALL ON public.objectives TO service_role;
ALTER TABLE public.objectives ENABLE ROW LEVEL SECURITY;

-- 4. Create key_activities table (Level 4, ዋ.ተ)
CREATE TABLE public.key_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  objective_id uuid NOT NULL REFERENCES public.objectives(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.key_activities TO authenticated;
GRANT ALL ON public.key_activities TO service_role;
ALTER TABLE public.key_activities ENABLE ROW LEVEL SECURITY;

-- 5. Create kpis table (Level 5, Objectives / KPI)
CREATE TABLE public.kpis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key_activity_id uuid NOT NULL REFERENCES public.key_activities(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  unit text NOT NULL DEFAULT '',
  baseline numeric NOT NULL DEFAULT 0,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.kpis TO authenticated;
GRANT ALL ON public.kpis TO service_role;
ALTER TABLE public.kpis ENABLE ROW LEVEL SECURITY;

-- Now update plans table references
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS program_id uuid REFERENCES public.programs(id) ON DELETE SET NULL;
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS goal_id uuid REFERENCES public.goals(id) ON DELETE SET NULL;
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS objective_id uuid REFERENCES public.objectives(id) ON DELETE SET NULL;
ALTER TABLE public.plans ADD COLUMN IF NOT EXISTS key_activity_id uuid REFERENCES public.key_activities(id) ON DELETE SET NULL;

-- Now update activities table references
ALTER TABLE public.activities ADD COLUMN IF NOT EXISTS kpi_id uuid REFERENCES public.kpis(id) ON DELETE SET NULL;

-- Set up RLS Policies for new tables (allowing system_admin and strategic_exec)
-- programs
CREATE POLICY "Read programs" ON public.programs FOR SELECT TO authenticated USING (true);
CREATE POLICY "Write programs ins" ON public.programs FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));
CREATE POLICY "Write programs upd" ON public.programs FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')) WITH CHECK (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));
CREATE POLICY "Write programs del" ON public.programs FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));

-- goals
CREATE POLICY "Read goals" ON public.goals FOR SELECT TO authenticated USING (true);
CREATE POLICY "Write goals ins" ON public.goals FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));
CREATE POLICY "Write goals upd" ON public.goals FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')) WITH CHECK (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));
CREATE POLICY "Write goals del" ON public.goals FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));

-- objectives
CREATE POLICY "Read objectives" ON public.objectives FOR SELECT TO authenticated USING (true);
CREATE POLICY "Write objectives ins" ON public.objectives FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));
CREATE POLICY "Write objectives upd" ON public.objectives FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')) WITH CHECK (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));
CREATE POLICY "Write objectives del" ON public.objectives FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));

-- key_activities
CREATE POLICY "Read key_activities" ON public.key_activities FOR SELECT TO authenticated USING (true);
CREATE POLICY "Write key_activities ins" ON public.key_activities FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));
CREATE POLICY "Write key_activities upd" ON public.key_activities FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')) WITH CHECK (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));
CREATE POLICY "Write key_activities del" ON public.key_activities FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));

-- kpis
CREATE POLICY "Read kpis" ON public.kpis FOR SELECT TO authenticated USING (true);
CREATE POLICY "Write kpis ins" ON public.kpis FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));
CREATE POLICY "Write kpis upd" ON public.kpis FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')) WITH CHECK (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));
CREATE POLICY "Write kpis del" ON public.kpis FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec'));

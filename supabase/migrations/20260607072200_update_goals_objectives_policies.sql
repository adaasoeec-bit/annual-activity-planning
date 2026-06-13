-- Update RLS policies to allow both system_admin and strategic_exec to insert/update/delete goals and objectives

-- Drop old policies for goals
DROP POLICY IF EXISTS "Admin writes goals ins" ON public.goals;
DROP POLICY IF EXISTS "Admin writes goals upd" ON public.goals;
DROP POLICY IF EXISTS "Admin writes goals del" ON public.goals;

-- Create updated policies for goals
CREATE POLICY "Admin and strategic exec writes goals ins" ON public.goals
  FOR INSERT TO authenticated WITH CHECK (
    public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')
  );

CREATE POLICY "Admin and strategic exec writes goals upd" ON public.goals
  FOR UPDATE TO authenticated USING (
    public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')
  ) WITH CHECK (
    public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')
  );

CREATE POLICY "Admin and strategic exec writes goals del" ON public.goals
  FOR DELETE TO authenticated USING (
    public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')
  );

-- Drop old policies for objectives
DROP POLICY IF EXISTS "Admin writes objectives ins" ON public.objectives;
DROP POLICY IF EXISTS "Admin writes objectives upd" ON public.objectives;
DROP POLICY IF EXISTS "Admin writes objectives del" ON public.objectives;

-- Create updated policies for objectives
CREATE POLICY "Admin and strategic exec writes objectives ins" ON public.objectives
  FOR INSERT TO authenticated WITH CHECK (
    public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')
  );

CREATE POLICY "Admin and strategic exec writes objectives upd" ON public.objectives
  FOR UPDATE TO authenticated USING (
    public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')
  ) WITH CHECK (
    public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')
  );

CREATE POLICY "Admin and strategic exec writes objectives del" ON public.objectives
  FOR DELETE TO authenticated USING (
    public.has_role(auth.uid(), 'system_admin') OR public.has_role(auth.uid(), 'strategic_exec')
  );

-- Restructure RLS policies on plans and activities to enforce strict submission locking

-- 1. Restructure Plans policies
DROP POLICY IF EXISTS "Update plans" ON public.plans;
CREATE POLICY "Update plans" ON public.plans
  FOR UPDATE TO authenticated
  USING (
    (auth.uid() = user_id AND (status = 'draft' OR status = 'rejected'))
    OR public.has_role(auth.uid(), 'system_admin')
    OR public.has_role(auth.uid(), 'college_dean')
    OR public.has_role(auth.uid(), 'academic_vp')
    OR public.has_role(auth.uid(), 'central_dean')
    OR public.has_role(auth.uid(), 'admin_vp')
    OR public.has_role(auth.uid(), 'research_director')
    OR public.has_role(auth.uid(), 'research_vp')
    OR public.has_role(auth.uid(), 'strategic_exec')
  )
  WITH CHECK (
    (auth.uid() = user_id AND (status = 'draft' OR status = 'submitted' OR status = 'rejected'))
    OR public.has_role(auth.uid(), 'system_admin')
    OR public.has_role(auth.uid(), 'college_dean')
    OR public.has_role(auth.uid(), 'academic_vp')
    OR public.has_role(auth.uid(), 'central_dean')
    OR public.has_role(auth.uid(), 'admin_vp')
    OR public.has_role(auth.uid(), 'research_director')
    OR public.has_role(auth.uid(), 'research_vp')
    OR public.has_role(auth.uid(), 'strategic_exec')
  );

DROP POLICY IF EXISTS "Delete own plans" ON public.plans;
CREATE POLICY "Delete own plans" ON public.plans
  FOR DELETE TO authenticated
  USING (
    (auth.uid() = user_id AND (status = 'draft' OR status = 'rejected'))
    OR public.has_role(auth.uid(), 'system_admin')
  );


-- 2. Restructure Activities policies (linked to plans)
DROP POLICY IF EXISTS "Write activities ins" ON public.activities;
CREATE POLICY "Write activities ins" ON public.activities
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.plans p 
      WHERE p.id = plan_id 
      AND (
        (p.user_id = auth.uid() AND (p.status = 'draft' OR p.status = 'rejected'))
        OR public.has_role(auth.uid(), 'system_admin')
      )
    )
  );

DROP POLICY IF EXISTS "Write activities upd" ON public.activities;
CREATE POLICY "Write activities upd" ON public.activities
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.plans p 
      WHERE p.id = plan_id 
      AND (
        (p.user_id = auth.uid() AND (p.status = 'draft' OR p.status = 'rejected'))
        OR public.has_role(auth.uid(), 'system_admin')
        OR public.has_role(auth.uid(), 'college_dean')
        OR public.has_role(auth.uid(), 'academic_vp')
        OR public.has_role(auth.uid(), 'central_dean')
        OR public.has_role(auth.uid(), 'admin_vp')
        OR public.has_role(auth.uid(), 'research_director')
        OR public.has_role(auth.uid(), 'research_vp')
        OR public.has_role(auth.uid(), 'strategic_exec')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.plans p 
      WHERE p.id = plan_id 
      AND (
        (p.user_id = auth.uid() AND (p.status = 'draft' OR p.status = 'rejected'))
        OR public.has_role(auth.uid(), 'system_admin')
        OR public.has_role(auth.uid(), 'college_dean')
        OR public.has_role(auth.uid(), 'academic_vp')
        OR public.has_role(auth.uid(), 'central_dean')
        OR public.has_role(auth.uid(), 'admin_vp')
        OR public.has_role(auth.uid(), 'research_director')
        OR public.has_role(auth.uid(), 'research_vp')
        OR public.has_role(auth.uid(), 'strategic_exec')
      )
    )
  );

DROP POLICY IF EXISTS "Write activities del" ON public.activities;
CREATE POLICY "Write activities del" ON public.activities
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.plans p 
      WHERE p.id = plan_id 
      AND (
        (p.user_id = auth.uid() AND (p.status = 'draft' OR p.status = 'rejected'))
        OR public.has_role(auth.uid(), 'system_admin')
      )
    )
  );

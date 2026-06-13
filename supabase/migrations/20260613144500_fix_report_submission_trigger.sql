-- 1. Ensure the monthly target columns exist on the activities table
ALTER TABLE public.activities 
ADD COLUMN IF NOT EXISTS target_m1 numeric NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS target_m2 numeric NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS target_m3 numeric NOT NULL DEFAULT 0;

-- 2. Drop any existing plans status triggers containing 'Only reviewers'
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN 
        SELECT tgname, relname 
        FROM pg_trigger 
        JOIN pg_class ON pg_class.oid = tgrelid 
        JOIN pg_namespace ON pg_namespace.oid = relnamespace
        JOIN pg_proc ON pg_proc.oid = tgfoid
        WHERE nspname = 'public' 
          AND relname = 'plans'
          AND prosrc LIKE '%Only reviewers%'
    LOOP
        EXECUTE 'DROP TRIGGER ' || quote_ident(r.tgname) || ' ON public.' || quote_ident(r.relname);
    END LOOP;
END $$;

-- 3. Update SELECT policy for plans to allow unit heads to read plans of their unit
DROP POLICY IF EXISTS "Read plans" ON public.plans;
CREATE POLICY "Read plans" ON public.plans
  FOR SELECT TO authenticated
  USING (
    (auth.uid() = user_id)
    OR (
      (
        public.has_role(auth.uid(), 'dept_head'::public.app_role) OR
        public.has_role(auth.uid(), 'admin_unit'::public.app_role) OR
        public.has_role(auth.uid(), 'research_unit'::public.app_role)
      ) AND
      unit_name = (SELECT unit FROM public.profiles WHERE id = auth.uid())
    )
    OR public.has_role(auth.uid(), 'system_admin'::public.app_role)
    OR public.has_role(auth.uid(), 'college_dean'::public.app_role)
    OR public.has_role(auth.uid(), 'academic_vp'::public.app_role)
    OR public.has_role(auth.uid(), 'central_dean'::public.app_role)
    OR public.has_role(auth.uid(), 'admin_vp'::public.app_role)
    OR public.has_role(auth.uid(), 'research_director'::public.app_role)
    OR public.has_role(auth.uid(), 'research_vp'::public.app_role)
    OR public.has_role(auth.uid(), 'strategic_exec'::public.app_role)
  );

-- 4. Update SELECT policy for activities to allow unit heads to read activities of their unit
DROP POLICY IF EXISTS "Read activities" ON public.activities;
CREATE POLICY "Read activities" ON public.activities
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.plans p 
      WHERE p.id = plan_id 
      AND (
        p.user_id = auth.uid()
        OR (
          (
            public.has_role(auth.uid(), 'dept_head'::public.app_role) OR
            public.has_role(auth.uid(), 'admin_unit'::public.app_role) OR
            public.has_role(auth.uid(), 'research_unit'::public.app_role)
          ) AND
          p.unit_name = (SELECT unit FROM public.profiles WHERE id = auth.uid())
        )
        OR public.has_role(auth.uid(), 'system_admin'::public.app_role)
        OR public.has_role(auth.uid(), 'college_dean'::public.app_role)
        OR public.has_role(auth.uid(), 'academic_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'central_dean'::public.app_role)
        OR public.has_role(auth.uid(), 'admin_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'research_director'::public.app_role)
        OR public.has_role(auth.uid(), 'research_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'strategic_exec'::public.app_role)
      )
    )
  );

-- 5. Update RLS policy for plans to allow owners and unit heads (dept_head, admin_unit, research_unit) to update approved plans
DROP POLICY IF EXISTS "Update plans" ON public.plans;
CREATE POLICY "Update plans" ON public.plans
  FOR UPDATE TO authenticated
  USING (
    (
      (
        auth.uid() = user_id OR
        (
          (
            public.has_role(auth.uid(), 'dept_head'::public.app_role) OR
            public.has_role(auth.uid(), 'admin_unit'::public.app_role) OR
            public.has_role(auth.uid(), 'research_unit'::public.app_role)
          ) AND
          unit_name = (SELECT unit FROM public.profiles WHERE id = auth.uid())
        )
      ) AND
      (status = 'draft' OR status = 'rejected' OR status = 'approved')
    )
    OR public.has_role(auth.uid(), 'system_admin'::public.app_role)
    OR public.has_role(auth.uid(), 'college_dean'::public.app_role)
    OR public.has_role(auth.uid(), 'academic_vp'::public.app_role)
    OR public.has_role(auth.uid(), 'central_dean'::public.app_role)
    OR public.has_role(auth.uid(), 'admin_vp'::public.app_role)
    OR public.has_role(auth.uid(), 'research_director'::public.app_role)
    OR public.has_role(auth.uid(), 'research_vp'::public.app_role)
    OR public.has_role(auth.uid(), 'strategic_exec'::public.app_role)
  )
  WITH CHECK (
    (
      (
        auth.uid() = user_id OR
        (
          (
            public.has_role(auth.uid(), 'dept_head'::public.app_role) OR
            public.has_role(auth.uid(), 'admin_unit'::public.app_role) OR
            public.has_role(auth.uid(), 'research_unit'::public.app_role)
          ) AND
          unit_name = (SELECT unit FROM public.profiles WHERE id = auth.uid())
        )
      ) AND
      (status = 'draft' OR status = 'submitted' OR status = 'rejected' OR status = 'approved')
    )
    OR public.has_role(auth.uid(), 'system_admin'::public.app_role)
    OR public.has_role(auth.uid(), 'college_dean'::public.app_role)
    OR public.has_role(auth.uid(), 'academic_vp'::public.app_role)
    OR public.has_role(auth.uid(), 'central_dean'::public.app_role)
    OR public.has_role(auth.uid(), 'admin_vp'::public.app_role)
    OR public.has_role(auth.uid(), 'research_director'::public.app_role)
    OR public.has_role(auth.uid(), 'research_vp'::public.app_role)
    OR public.has_role(auth.uid(), 'strategic_exec'::public.app_role)
  );

-- 6. Create or replace the plan update validation trigger function
CREATE OR REPLACE FUNCTION public.trg_check_plan_status_update()
RETURNS trigger AS $$
DECLARE
  is_reviewer boolean;
BEGIN
  is_reviewer := (
    public.has_role(auth.uid(), 'system_admin'::public.app_role) OR
    public.has_role(auth.uid(), 'college_dean'::public.app_role) OR
    public.has_role(auth.uid(), 'academic_vp'::public.app_role) OR
    public.has_role(auth.uid(), 'central_dean'::public.app_role) OR
    public.has_role(auth.uid(), 'admin_vp'::public.app_role) OR
    public.has_role(auth.uid(), 'research_director'::public.app_role) OR
    public.has_role(auth.uid(), 'research_vp'::public.app_role) OR
    public.has_role(auth.uid(), 'strategic_exec'::public.app_role)
  );

  -- If old status is approved and user is not a reviewer, they can ONLY update report_status and report_submitted_at
  IF OLD.status = 'approved' AND NOT is_reviewer THEN
    IF (NEW.id IS DISTINCT FROM OLD.id) OR
       (NEW.user_id IS DISTINCT FROM OLD.user_id) OR
       (NEW.unit_name IS DISTINCT FROM OLD.unit_name) OR
       (NEW.fiscal_year IS DISTINCT FROM OLD.fiscal_year) OR
       (NEW.quarter IS DISTINCT FROM OLD.quarter) OR
       (NEW.wing IS DISTINCT FROM OLD.wing) OR
       (NEW.goal_id IS DISTINCT FROM OLD.goal_id) OR
       (NEW.objective_id IS DISTINCT FROM OLD.objective_id) OR
       (NEW.annual_target IS DISTINCT FROM OLD.annual_target) OR
       (NEW.status IS DISTINCT FROM OLD.status) OR
       (NEW.submitted_at IS DISTINCT FROM OLD.submitted_at) OR
       (NEW.created_at IS DISTINCT FROM OLD.created_at)
    THEN
      RAISE EXCEPTION 'Only reviewers can change plan status or modify approved plan details';
    END IF;
  END IF;

  -- Prevent non-reviewers from changing plan status to approved
  IF NEW.status = 'approved' AND OLD.status <> 'approved' AND NOT is_reviewer THEN
    RAISE EXCEPTION 'Only reviewers can approve plans';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach status check trigger to plans table
DROP TRIGGER IF EXISTS trg_plans_status_check ON public.plans;
CREATE TRIGGER trg_plans_status_check
  BEFORE UPDATE ON public.plans
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_check_plan_status_update();

-- 7. Update RLS policy for inserting activities to allow owners, unit heads, and reviewers to insert activities
DROP POLICY IF EXISTS "Write activities ins" ON public.activities;
CREATE POLICY "Write activities ins" ON public.activities
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.plans p 
      WHERE p.id = plan_id 
      AND (
        (
          (
            p.user_id = auth.uid() OR
            (
              (
                public.has_role(auth.uid(), 'dept_head'::public.app_role) OR
                public.has_role(auth.uid(), 'admin_unit'::public.app_role) OR
                public.has_role(auth.uid(), 'research_unit'::public.app_role)
              ) AND
              p.unit_name = (SELECT unit FROM public.profiles WHERE id = auth.uid())
            )
          ) AND
          (p.status = 'draft' OR p.status = 'rejected' OR p.status = 'submitted')
        )
        OR public.has_role(auth.uid(), 'system_admin'::public.app_role)
        OR public.has_role(auth.uid(), 'college_dean'::public.app_role)
        OR public.has_role(auth.uid(), 'academic_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'central_dean'::public.app_role)
        OR public.has_role(auth.uid(), 'admin_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'research_director'::public.app_role)
        OR public.has_role(auth.uid(), 'research_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'strategic_exec'::public.app_role)
      )
    )
  );

-- 8. Update RLS policy for deleting activities to allow owners, unit heads, and reviewers to delete activities
DROP POLICY IF EXISTS "Write activities del" ON public.activities;
CREATE POLICY "Write activities del" ON public.activities
  FOR DELETE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.plans p 
      WHERE p.id = plan_id 
      AND (
        (
          (
            p.user_id = auth.uid() OR
            (
              (
                public.has_role(auth.uid(), 'dept_head'::public.app_role) OR
                public.has_role(auth.uid(), 'admin_unit'::public.app_role) OR
                public.has_role(auth.uid(), 'research_unit'::public.app_role)
              ) AND
              p.unit_name = (SELECT unit FROM public.profiles WHERE id = auth.uid())
            )
          ) AND
          (p.status = 'draft' OR p.status = 'rejected' OR p.status = 'submitted')
        )
        OR public.has_role(auth.uid(), 'system_admin'::public.app_role)
        OR public.has_role(auth.uid(), 'college_dean'::public.app_role)
        OR public.has_role(auth.uid(), 'academic_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'central_dean'::public.app_role)
        OR public.has_role(auth.uid(), 'admin_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'research_director'::public.app_role)
        OR public.has_role(auth.uid(), 'research_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'strategic_exec'::public.app_role)
      )
    )
  );

-- 9. Update RLS policy for updating activities to allow owners and unit heads to update actuals on approved plans
DROP POLICY IF EXISTS "Write activities upd" ON public.activities;
CREATE POLICY "Write activities upd" ON public.activities
  FOR UPDATE TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.plans p 
      WHERE p.id = plan_id 
      AND (
        (
          (
            p.user_id = auth.uid() OR
            (
              (
                public.has_role(auth.uid(), 'dept_head'::public.app_role) OR
                public.has_role(auth.uid(), 'admin_unit'::public.app_role) OR
                public.has_role(auth.uid(), 'research_unit'::public.app_role)
              ) AND
              p.unit_name = (SELECT unit FROM public.profiles WHERE id = auth.uid())
            )
          ) AND
          (p.status = 'draft' OR p.status = 'rejected' OR p.status = 'approved')
        )
        OR public.has_role(auth.uid(), 'system_admin'::public.app_role)
        OR public.has_role(auth.uid(), 'college_dean'::public.app_role)
        OR public.has_role(auth.uid(), 'academic_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'central_dean'::public.app_role)
        OR public.has_role(auth.uid(), 'admin_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'research_director'::public.app_role)
        OR public.has_role(auth.uid(), 'research_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'strategic_exec'::public.app_role)
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.plans p 
      WHERE p.id = plan_id 
      AND (
        (
          (
            p.user_id = auth.uid() OR
            (
              (
                public.has_role(auth.uid(), 'dept_head'::public.app_role) OR
                public.has_role(auth.uid(), 'admin_unit'::public.app_role) OR
                public.has_role(auth.uid(), 'research_unit'::public.app_role)
              ) AND
              p.unit_name = (SELECT unit FROM public.profiles WHERE id = auth.uid())
            )
          ) AND
          (p.status = 'draft' OR p.status = 'rejected' OR p.status = 'approved')
        )
        OR public.has_role(auth.uid(), 'system_admin'::public.app_role)
        OR public.has_role(auth.uid(), 'college_dean'::public.app_role)
        OR public.has_role(auth.uid(), 'academic_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'central_dean'::public.app_role)
        OR public.has_role(auth.uid(), 'admin_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'research_director'::public.app_role)
        OR public.has_role(auth.uid(), 'research_vp'::public.app_role)
        OR public.has_role(auth.uid(), 'strategic_exec'::public.app_role)
      )
    )
  );

-- 10. Create or replace the activity update validation trigger function
CREATE OR REPLACE FUNCTION public.trg_check_activity_update()
RETURNS trigger AS $$
DECLARE
  plan_status text;
  plan_creator_id uuid;
  plan_unit text;
  is_planner boolean;
  is_reviewer boolean;
BEGIN
  -- Get plan status, creator ID, and unit name
  SELECT status, user_id, unit_name
  INTO plan_status, plan_creator_id, plan_unit
  FROM public.plans
  WHERE id = OLD.plan_id;

  is_planner := (
    plan_creator_id = auth.uid() OR
    (
      (
        public.has_role(auth.uid(), 'dept_head'::public.app_role) OR
        public.has_role(auth.uid(), 'admin_unit'::public.app_role) OR
        public.has_role(auth.uid(), 'research_unit'::public.app_role)
      ) AND
      plan_unit = (SELECT unit FROM public.profiles WHERE id = auth.uid())
    )
  );

  is_reviewer := (
    public.has_role(auth.uid(), 'system_admin'::public.app_role) OR
    public.has_role(auth.uid(), 'college_dean'::public.app_role) OR
    public.has_role(auth.uid(), 'academic_vp'::public.app_role) OR
    public.has_role(auth.uid(), 'central_dean'::public.app_role) OR
    public.has_role(auth.uid(), 'admin_vp'::public.app_role) OR
    public.has_role(auth.uid(), 'research_director'::public.app_role) OR
    public.has_role(auth.uid(), 'research_vp'::public.app_role) OR
    public.has_role(auth.uid(), 'strategic_exec'::public.app_role)
  );

  -- If plan is approved, restrict what plan planners/owners can change
  IF plan_status = 'approved' AND is_planner AND NOT is_reviewer THEN
    -- Planners can ONLY change m1, m2, m3 (actuals)
    IF (NEW.id IS DISTINCT FROM OLD.id) OR
       (NEW.plan_id IS DISTINCT FROM OLD.plan_id) OR
       (NEW.name IS DISTINCT FROM OLD.name) OR
       (NEW.position IS DISTINCT FROM OLD.position) OR
       (NEW.responsible IS DISTINCT FROM OLD.responsible) OR
       (NEW.target IS DISTINCT FROM OLD.target) OR
       (NEW.target_m1 IS DISTINCT FROM OLD.target_m1) OR
       (NEW.target_m2 IS DISTINCT FROM OLD.target_m2) OR
       (NEW.target_m3 IS DISTINCT FROM OLD.target_m3)
    THEN
      RAISE EXCEPTION 'Approved plan targets and details are locked. You can only update actual achievements (m1, m2, m3).';
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach update check trigger to activities table
DROP TRIGGER IF EXISTS trg_activities_status_check ON public.activities;
CREATE TRIGGER trg_activities_status_check
  BEFORE UPDATE ON public.activities
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_check_activity_update();

-- 11. Force Supabase (PostgREST) to reload its schema cache
NOTIFY pgrst, 'reload schema';

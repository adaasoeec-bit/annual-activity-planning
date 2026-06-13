
-- Enums
CREATE TYPE public.app_role AS ENUM (
  'system_admin','dept_head','college_dean','academic_vp',
  'admin_unit','central_dean','admin_vp',
  'research_unit','research_director','research_vp','strategic_exec'
);
CREATE TYPE public.wing AS ENUM ('academic','admin','research');

-- profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  wing public.wing,
  unit text NOT NULL DEFAULT '',
  avatar text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- user_roles
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- goals
CREATE TABLE public.goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  name text NOT NULL,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.goals TO authenticated;
GRANT ALL ON public.goals TO service_role;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

-- objectives
CREATE TABLE public.objectives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES public.goals(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  kpi text NOT NULL DEFAULT '',
  unit text NOT NULL DEFAULT '',
  baseline numeric NOT NULL DEFAULT 0,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.objectives TO authenticated;
GRANT ALL ON public.objectives TO service_role;
ALTER TABLE public.objectives ENABLE ROW LEVEL SECURITY;

-- plans
CREATE TABLE public.plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  unit_name text NOT NULL,
  wing public.wing NOT NULL,
  fiscal_year text NOT NULL,
  quarter text NOT NULL,
  goal_id uuid REFERENCES public.goals(id) ON DELETE SET NULL,
  objective_id uuid REFERENCES public.objectives(id) ON DELETE SET NULL,
  annual_target numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft',
  submitted_at date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.plans TO authenticated;
GRANT ALL ON public.plans TO service_role;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;

-- activities
CREATE TABLE public.activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES public.plans(id) ON DELETE CASCADE,
  name text NOT NULL,
  target numeric NOT NULL DEFAULT 0,
  m1 numeric NOT NULL DEFAULT 0,
  m2 numeric NOT NULL DEFAULT 0,
  m3 numeric NOT NULL DEFAULT 0,
  responsible text NOT NULL DEFAULT '',
  position int NOT NULL DEFAULT 0
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.activities TO authenticated;
GRANT ALL ON public.activities TO service_role;
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

-- plan_comments
CREATE TABLE public.plan_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES public.plans(id) ON DELETE CASCADE,
  author_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  author_name text NOT NULL,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.plan_comments TO authenticated;
GRANT ALL ON public.plan_comments TO service_role;
ALTER TABLE public.plan_comments ENABLE ROW LEVEL SECURITY;

-- Policies: profiles
CREATE POLICY "Authenticated read profiles" ON public.profiles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Update own profile" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Admin inserts profiles" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'system_admin'));
CREATE POLICY "Admin deletes profiles" ON public.profiles
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'system_admin'));

-- Policies: user_roles
CREATE POLICY "Read user_roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'system_admin'));
CREATE POLICY "Admin inserts roles" ON public.user_roles
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'system_admin'));
CREATE POLICY "Admin updates roles" ON public.user_roles
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'system_admin'))
  WITH CHECK (public.has_role(auth.uid(),'system_admin'));
CREATE POLICY "Admin deletes roles" ON public.user_roles
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'system_admin'));

-- Policies: goals
CREATE POLICY "Read goals" ON public.goals
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin writes goals ins" ON public.goals
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'system_admin'));
CREATE POLICY "Admin writes goals upd" ON public.goals
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'system_admin'))
  WITH CHECK (public.has_role(auth.uid(),'system_admin'));
CREATE POLICY "Admin writes goals del" ON public.goals
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'system_admin'));

-- Policies: objectives
CREATE POLICY "Read objectives" ON public.objectives
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin writes objectives ins" ON public.objectives
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'system_admin'));
CREATE POLICY "Admin writes objectives upd" ON public.objectives
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'system_admin'))
  WITH CHECK (public.has_role(auth.uid(),'system_admin'));
CREATE POLICY "Admin writes objectives del" ON public.objectives
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'system_admin'));

-- Policies: plans
CREATE POLICY "Read plans" ON public.plans
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Insert own plans" ON public.plans
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Update plans" ON public.plans
  FOR UPDATE TO authenticated USING (
    auth.uid() = user_id
    OR public.has_role(auth.uid(),'system_admin')
    OR public.has_role(auth.uid(),'college_dean')
    OR public.has_role(auth.uid(),'academic_vp')
    OR public.has_role(auth.uid(),'central_dean')
    OR public.has_role(auth.uid(),'admin_vp')
    OR public.has_role(auth.uid(),'research_director')
    OR public.has_role(auth.uid(),'research_vp')
    OR public.has_role(auth.uid(),'strategic_exec')
  );
CREATE POLICY "Delete own plans" ON public.plans
  FOR DELETE TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(),'system_admin'));

-- Policies: activities (mirror parent plan write rights via plan owner / admin)
CREATE POLICY "Read activities" ON public.activities
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Write activities ins" ON public.activities
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.plans p WHERE p.id = plan_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(),'system_admin'))));
CREATE POLICY "Write activities upd" ON public.activities
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.plans p WHERE p.id = plan_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(),'system_admin'))))
  WITH CHECK (EXISTS (SELECT 1 FROM public.plans p WHERE p.id = plan_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(),'system_admin'))));
CREATE POLICY "Write activities del" ON public.activities
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.plans p WHERE p.id = plan_id AND (p.user_id = auth.uid() OR public.has_role(auth.uid(),'system_admin'))));

-- Policies: plan_comments
CREATE POLICY "Read comments" ON public.plan_comments
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Insert comments" ON public.plan_comments
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id);

-- Updated-at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_plans_updated BEFORE UPDATE ON public.plans
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- New-user handler: bootstrap first user as system_admin, otherwise read role from metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  meta jsonb;
  user_count int;
  assigned_role public.app_role;
BEGIN
  meta := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);

  INSERT INTO public.profiles(id, name, wing, unit, avatar)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(meta->>'name',''), split_part(NEW.email,'@',1)),
    CASE WHEN NULLIF(meta->>'wing','') IS NULL THEN NULL
         ELSE (meta->>'wing')::public.wing END,
    COALESCE(meta->>'unit',''),
    COALESCE(NULLIF(meta->>'avatar',''), upper(substr(NEW.email,1,2)))
  );

  SELECT count(*) INTO user_count FROM public.user_roles;
  IF user_count = 0 THEN
    assigned_role := 'system_admin';
  ELSIF meta ? 'role' AND NULLIF(meta->>'role','') IS NOT NULL THEN
    assigned_role := (meta->>'role')::public.app_role;
  ELSE
    assigned_role := 'dept_head';
  END IF;

  INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, assigned_role);
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Drop old blob store
DROP TABLE IF EXISTS public.aap_state;

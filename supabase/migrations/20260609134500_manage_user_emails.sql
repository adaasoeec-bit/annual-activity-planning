-- Alter public.profiles to add email column
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email text;

-- Update existing profiles with emails from auth.users
UPDATE public.profiles p
SET email = u.email
FROM auth.users u
WHERE p.id = u.id;

-- Update public.handle_new_user trigger function to populate email column
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  meta jsonb;
  user_count int;
  assigned_role public.app_role;
BEGIN
  meta := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);

  INSERT INTO public.profiles(id, name, wing, unit, avatar, email)
  VALUES (
    NEW.id,
    COALESCE(NULLIF(meta->>'name',''), split_part(NEW.email,'@',1)),
    CASE WHEN NULLIF(meta->>'wing','') IS NULL THEN NULL
         ELSE (meta->>'wing')::public.wing END,
    COALESCE(meta->>'unit',''),
    COALESCE(NULLIF(meta->>'avatar',''), upper(substr(NEW.email,1,2))),
    NEW.email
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

-- Update SELECT policy on public.profiles to restrict non-admins to only read their own profiles
DROP POLICY IF EXISTS "Authenticated read profiles" ON public.profiles;
CREATE POLICY "Authenticated read profiles" ON public.profiles
  FOR SELECT TO authenticated USING (id = auth.uid() OR public.has_role(auth.uid(), 'system_admin'));

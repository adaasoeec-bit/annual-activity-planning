-- Create SECURITY DEFINER RPC functions for system admins to create, update, and delete users directly.
-- This bypasses the need for the SUPABASE_SERVICE_ROLE_KEY secret in edge functions/node.js runtime.
-- These functions use dynamic SQL to avoid static dependencies on the auth schema, 
-- resolving the "Database error querying schema" PostgREST caching issue.

-- Enable pgcrypto extension for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. RPC Create User
CREATE OR REPLACE FUNCTION public.rpc_create_user(
  new_email text,
  new_password text,
  new_name text,
  new_role text,
  new_wing text,
  new_unit text,
  new_avatar text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog, extensions
AS $$
DECLARE
  new_user_id uuid;
  assigned_role public.app_role;
  parsed_wing public.wing;
  insert_user_query text;
  insert_identity_query text;
BEGIN
  -- Check if caller is system admin
  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() AND ur.role = 'system_admin'
  ) THEN
    RAISE EXCEPTION 'Only system administrators can perform this action.';
  END IF;

  -- Validate role
  assigned_role := new_role::public.app_role;
  IF new_wing IS NOT NULL AND new_wing <> '' THEN
    parsed_wing := new_wing::public.wing;
  ELSE
    parsed_wing := NULL;
  END IF;

  new_user_id := gen_random_uuid();
  
  -- Insert dynamically into auth.users to avoid static schema inspection errors
  insert_user_query := 'INSERT INTO auth.users (
    id, instance_id, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, is_super_admin, role, aud, created_at, updated_at
  ) VALUES ($1, $2, $3, crypt($4, gen_salt(''bf'')), now(), $5, $6, false, $7, $8, now(), now())';
  
  EXECUTE insert_user_query USING 
    new_user_id,
    '00000000-0000-0000-0000-000000000000'::uuid,
    new_email,
    new_password,
    '{"provider": "email", "providers": ["email"]}'::jsonb,
    jsonb_build_object(
      'name', new_name,
      'role', new_role,
      'wing', COALESCE(new_wing, ''),
      'unit', COALESCE(new_unit, ''),
      'avatar', COALESCE(new_avatar, '')
    ),
    'authenticated',
    'authenticated';

  -- Insert dynamically into auth.identities
  insert_identity_query := 'INSERT INTO auth.identities (
    id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at
  ) VALUES ($1, $1, $2, $3, $4, now(), now(), now())';
  
  EXECUTE insert_identity_query USING
    new_user_id,
    jsonb_build_object('sub', new_user_id, 'email', new_email),
    'email',
    new_email;

  -- Ensure role mapping is correct
  DELETE FROM public.user_roles WHERE user_id = new_user_id;
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new_user_id, assigned_role);

  -- Explicitly update profile values in case
  UPDATE public.profiles
  SET name = new_name,
      wing = parsed_wing,
      unit = COALESCE(new_unit, ''),
      avatar = COALESCE(new_avatar, ''),
      email = new_email
  WHERE id = new_user_id;

  RETURN jsonb_build_object('id', new_user_id, 'email', new_email);
END;
$$;

-- 2. RPC Update User
CREATE OR REPLACE FUNCTION public.rpc_update_user(
  target_user_id uuid,
  new_email text,
  new_name text,
  new_role text,
  new_wing text,
  new_unit text,
  new_avatar text,
  new_password text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog, extensions
AS $$
DECLARE
  assigned_role public.app_role;
  parsed_wing public.wing;
  update_query text;
BEGIN
  -- Check if caller is system admin
  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() AND ur.role = 'system_admin'
  ) THEN
    RAISE EXCEPTION 'Only system administrators can perform this action.';
  END IF;

  -- Validate role & wing
  assigned_role := new_role::public.app_role;
  IF new_wing IS NOT NULL AND new_wing <> '' THEN
    parsed_wing := new_wing::public.wing;
  ELSE
    parsed_wing := NULL;
  END IF;

  -- Update auth.users dynamically to bypass static schema checking
  update_query := 'UPDATE auth.users SET updated_at = now()';
  
  IF new_email IS NOT NULL AND new_email <> '' THEN
    update_query := update_query || ', email = ' || quote_literal(new_email);
  END IF;

  IF new_password IS NOT NULL AND new_password <> '' THEN
    update_query := update_query || ', encrypted_password = crypt(' || quote_literal(new_password) || ', gen_salt(''bf''))';
  END IF;

  IF new_name IS NOT NULL OR new_role IS NOT NULL OR new_wing IS NOT NULL OR new_unit IS NOT NULL OR new_avatar IS NOT NULL THEN
    update_query := update_query || ', raw_user_meta_data = COALESCE(raw_user_meta_data, ''{}''::jsonb) || ' || quote_literal(jsonb_build_object(
      'name', new_name,
      'role', new_role,
      'wing', COALESCE(new_wing, ''),
      'unit', COALESCE(new_unit, ''),
      'avatar', COALESCE(new_avatar, '')
    )::text);
  END IF;

  update_query := update_query || ' WHERE id = ' || quote_literal(target_user_id::text);
  EXECUTE update_query;

  -- Update auth.identities dynamically
  IF new_email IS NOT NULL AND new_email <> '' THEN
    EXECUTE 'UPDATE auth.identities SET provider_id = $1, identity_data = identity_data || jsonb_build_object(''email'', $1), updated_at = now() WHERE user_id = $2 AND provider = ''email'''
    USING new_email, target_user_id;
  END IF;

  -- Update user_roles
  UPDATE public.user_roles
  SET role = assigned_role
  WHERE user_id = target_user_id;
  
  IF NOT FOUND THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (target_user_id, assigned_role);
  END IF;

  -- Update profiles
  UPDATE public.profiles
  SET name = new_name,
      wing = parsed_wing,
      unit = COALESCE(new_unit, ''),
      avatar = COALESCE(new_avatar, ''),
      email = COALESCE(new_email, email)
  WHERE id = target_user_id;

  RETURN jsonb_build_object('ok', true);
END;
$$;

-- 3. RPC Delete User
CREATE OR REPLACE FUNCTION public.rpc_delete_user(
  target_user_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog, extensions
AS $$
BEGIN
  -- Check if caller is system admin
  IF NOT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid() AND ur.role = 'system_admin'
  ) THEN
    RAISE EXCEPTION 'Only system administrators can perform this action.';
  END IF;

  -- Prevent self-deletion
  IF target_user_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot delete your own account.';
  END IF;

  -- Delete dynamically
  EXECUTE 'DELETE FROM auth.users WHERE id = $1' USING target_user_id;

  RETURN jsonb_build_object('ok', true);
END;
$$;

-- Ensure system admin policy to update all profiles is present
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE policyname = 'Admin updates profiles'
  ) THEN
    CREATE POLICY "Admin updates profiles" ON public.profiles
      FOR UPDATE TO authenticated
      USING (public.has_role(auth.uid(), 'system_admin'))
      WITH CHECK (public.has_role(auth.uid(), 'system_admin'));
  END IF;
END $$;

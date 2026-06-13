
CREATE TYPE public.org_unit_kind AS ENUM ('college','department','unit','office','other');

CREATE TABLE public.org_units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text NOT NULL DEFAULT '',
  kind public.org_unit_kind NOT NULL DEFAULT 'unit',
  wing public.wing NULL,
  parent_id uuid NULL REFERENCES public.org_units(id) ON DELETE SET NULL,
  position int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.org_units TO authenticated;
GRANT ALL ON public.org_units TO service_role;

ALTER TABLE public.org_units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Read org_units"
  ON public.org_units FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin writes org_units ins"
  ON public.org_units FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'system_admin'));

CREATE POLICY "Admin writes org_units upd"
  ON public.org_units FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'system_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'system_admin'));

CREATE POLICY "Admin writes org_units del"
  ON public.org_units FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'system_admin'));

CREATE TRIGGER set_org_units_updated_at
  BEFORE UPDATE ON public.org_units
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

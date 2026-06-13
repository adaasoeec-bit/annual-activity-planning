
CREATE TABLE public.aap_state (
  key text PRIMARY KEY,
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.aap_state TO anon, authenticated;
GRANT ALL ON public.aap_state TO service_role;

ALTER TABLE public.aap_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read aap_state"  ON public.aap_state FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public write aap_state" ON public.aap_state FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Public update aap_state" ON public.aap_state FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

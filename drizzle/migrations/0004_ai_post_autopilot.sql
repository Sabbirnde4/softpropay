CREATE TABLE public.ai_post_autopilot (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  enabled boolean NOT NULL DEFAULT true,
  paused_reason text,
  locked_until timestamptz,
  last_run_at timestamptz,
  last_result text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.ai_post_autopilot TO authenticated;
GRANT ALL ON public.ai_post_autopilot TO service_role;
ALTER TABLE public.ai_post_autopilot ENABLE ROW LEVEL SECURITY;
CREATE POLICY ai_autopilot_admin_read ON public.ai_post_autopilot FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY ai_autopilot_admin_update ON public.ai_post_autopilot FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.ai_post_autopilot (id) VALUES (1);
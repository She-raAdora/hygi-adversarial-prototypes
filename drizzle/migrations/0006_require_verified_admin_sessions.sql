CREATE OR REPLACE FUNCTION public.current_session_is_verified()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT coalesce(auth.jwt() ->> 'aal', '') = 'aal2';
$$;

REVOKE ALL ON FUNCTION public.current_session_is_verified() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.current_session_is_verified() TO authenticated, service_role;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'backlink_alert_settings','backlink_alerts','backlink_snapshots','backlink_trusted_entries',
    'seo_scan_runs','contact_requests','disavow_uploads','disavow_domain_statuses','spam_link_entries'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Verified sessions only" ON public.%I', t);
    EXECUTE format(
      'CREATE POLICY "Verified sessions only" ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING (public.current_session_is_verified()) WITH CHECK (public.current_session_is_verified())',
      t
    );
  END LOOP;
END $$;

DROP POLICY IF EXISTS "Verified sessions only" ON public.lesson_metric_events;
CREATE POLICY "Verified sessions only" ON public.lesson_metric_events
  AS RESTRICTIVE FOR SELECT TO authenticated
  USING (public.current_session_is_verified());
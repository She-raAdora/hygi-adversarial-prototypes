-- 1. Contact requests: count-only access for verified admins
CREATE OR REPLACE FUNCTION public.contact_request_counts()
RETURNS TABLE (total bigint, last_7_days bigint)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL
     OR NOT public.has_role(auth.uid(), 'admin'::public.app_role)
     OR NOT public.current_session_is_verified() THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT count(*)::bigint,
           count(*) FILTER (WHERE c.created_at >= now() - interval '7 days')::bigint
    FROM public.contact_requests c;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.contact_request_counts() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.contact_request_counts() TO authenticated, service_role;

DROP POLICY IF EXISTS "Admins can read contact requests" ON public.contact_requests;
REVOKE SELECT ON public.contact_requests FROM authenticated, anon;

-- 2. Trusted entries: attribution is set by the database and never changes
CREATE OR REPLACE FUNCTION public.pin_trusted_entry_attribution()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF auth.uid() IS NOT NULL THEN
      NEW.created_by := auth.uid();
      NEW.created_at := now();
    END IF;
  ELSE
    NEW.created_by := OLD.created_by;
    NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER backlink_trusted_entries_pin_attribution
BEFORE INSERT OR UPDATE ON public.backlink_trusted_entries
FOR EACH ROW EXECUTE FUNCTION public.pin_trusted_entry_attribution();

-- 3. Alerts: review stamp is set by the database; alert details are immutable
CREATE OR REPLACE FUNCTION public.pin_backlink_alert_review()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN NEW; -- trusted server process
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.acknowledged_at := NULL;
    NEW.acknowledged_by := NULL;
    NEW.created_at := now();
    RETURN NEW;
  END IF;

  NEW.target := OLD.target;
  NEW.kind := OLD.kind;
  NEW.value := OLD.value;
  NEW.category := OLD.category;
  NEW.score := OLD.score;
  NEW.level := OLD.level;
  NEW.reasons := OLD.reasons;
  NEW.snapshot_id := OLD.snapshot_id;
  NEW.created_at := OLD.created_at;

  IF NEW.acknowledged_at IS NULL THEN
    NEW.acknowledged_by := NULL;
  ELSIF OLD.acknowledged_at IS NOT NULL THEN
    NEW.acknowledged_at := OLD.acknowledged_at;
    NEW.acknowledged_by := OLD.acknowledged_by;
  ELSE
    NEW.acknowledged_at := now();
    NEW.acknowledged_by := auth.uid();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER backlink_alerts_pin_review
BEFORE INSERT OR UPDATE ON public.backlink_alerts
FOR EACH ROW EXECUTE FUNCTION public.pin_backlink_alert_review();
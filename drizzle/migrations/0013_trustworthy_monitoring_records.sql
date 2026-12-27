-- 1. Backlink snapshots: only the server (after fetching the report itself) may record them.
DROP POLICY IF EXISTS "Admins can record backlink snapshots" ON public.backlink_snapshots;
REVOKE INSERT, UPDATE, DELETE ON public.backlink_snapshots FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.pin_backlink_snapshot_time()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $$
BEGIN
  NEW.captured_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS pin_backlink_snapshot_time ON public.backlink_snapshots;
CREATE TRIGGER pin_backlink_snapshot_time
BEFORE INSERT ON public.backlink_snapshots
FOR EACH ROW EXECUTE FUNCTION public.pin_backlink_snapshot_time();

-- 2. Spam link entries: author and creation time are set once and never editable.
CREATE OR REPLACE FUNCTION public.pin_spam_link_attribution()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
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

DROP TRIGGER IF EXISTS pin_spam_link_attribution ON public.spam_link_entries;
CREATE TRIGGER pin_spam_link_attribution
BEFORE INSERT OR UPDATE ON public.spam_link_entries
FOR EACH ROW EXECUTE FUNCTION public.pin_spam_link_attribution();

-- 3. Disavow uploads: time, author and counts are derived, never caller-supplied.
CREATE OR REPLACE FUNCTION public.pin_disavow_upload_record()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $$
BEGIN
  NEW.domains := ARRAY(
    SELECT s.v FROM (
      SELECT lower(trim(u.d)) AS v, min(u.ord) AS o
      FROM unnest(NEW.domains) WITH ORDINALITY AS u(d, ord)
      WHERE trim(u.d) <> ''
      GROUP BY 1
    ) s ORDER BY s.o
  );
  IF cardinality(NEW.domains) = 0 THEN
    RAISE EXCEPTION 'An upload must list at least one domain';
  END IF;
  NEW.domains_selected := cardinality(NEW.domains);
  NEW.domains_accepted := 0;
  NEW.uploaded_at := now();
  IF auth.uid() IS NOT NULL THEN
    NEW.created_by := auth.uid();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS pin_disavow_upload_record ON public.disavow_uploads;
CREATE TRIGGER pin_disavow_upload_record
BEFORE INSERT ON public.disavow_uploads
FOR EACH ROW EXECUTE FUNCTION public.pin_disavow_upload_record();
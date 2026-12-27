CREATE OR REPLACE FUNCTION public.pin_learner_badges()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  -- The server process (no signed-in user) writes badge scores after grading quiz answers.
  IF auth.uid() IS NULL THEN
    RETURN NEW;
  END IF;
  -- A signed-in learner can never set badge scores directly.
  IF TG_OP = 'INSERT' THEN
    NEW.badges := '{}'::jsonb;
  ELSE
    NEW.badges := OLD.badges;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER learner_progress_pin_badges
BEFORE INSERT OR UPDATE ON public.learner_progress
FOR EACH ROW EXECUTE FUNCTION public.pin_learner_badges();
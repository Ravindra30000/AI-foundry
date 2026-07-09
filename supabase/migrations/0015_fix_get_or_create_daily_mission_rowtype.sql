-- Migration 0015: Fix get_or_create_daily_mission record rowtype plpgsql bug
-- Ensures v_mission is typed as learning.missions so that field checks like v_mission.id do not fail when no row is found.

CREATE OR REPLACE FUNCTION public.get_or_create_daily_mission(p_profession text DEFAULT NULL, p_timezone text DEFAULT 'UTC')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_profession text;
  v_local_today date;
  v_mission learning.missions;
  v_result jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  v_local_today := (now() AT TIME ZONE p_timezone)::date;

  -- Get user's profession from profile if not provided
  IF p_profession IS NULL OR p_profession = '' THEN
    SELECT profession INTO v_profession
    FROM identity.profiles
    WHERE id = v_user_id;
  ELSE
    v_profession := lower(trim(p_profession));
  END IF;

  IF v_profession IS NULL OR v_profession = '' THEN
    v_profession := 'dev';
  END IF;

  -- Look for an existing mission assigned or completed today (in user's timezone)
  SELECT * INTO v_mission
  FROM learning.missions
  WHERE user_id = v_user_id AND (created_at AT TIME ZONE p_timezone)::date = v_local_today
  ORDER BY created_at DESC
  LIMIT 1;

  -- If found, return it
  IF v_mission.id IS NOT NULL THEN
    RETURN to_jsonb(v_mission);
  END IF;

  -- Create one based on profession
  IF v_profession = 'pm' THEN
    INSERT INTO learning.missions (user_id, kind, status, title, description)
    VALUES (v_user_id, 'prompt_optimization', 'assigned', 'Optimize PRD Prompt', 'Refine the prompt used to draft technical specifications to ensure it includes all performance constraints.')
    RETURNING * INTO v_mission;
  ELSIF v_profession = 'mkt' THEN
    INSERT INTO learning.missions (user_id, kind, status, title, description)
    VALUES (v_user_id, 'brand_audit', 'assigned', 'Brand Safety Audit', 'Review generated copy variations for adherence to compliance and ethical guidelines.')
    RETURNING * INTO v_mission;
  ELSE
    INSERT INTO learning.missions (user_id, kind, status, title, description)
    VALUES (v_user_id, 'code_audit', 'assigned', 'Audit Query Prompt', 'Review an LLM query generation prompt for potential SQL injection vulnerabilities.')
    RETURNING * INTO v_mission;
  END IF;

  RETURN to_jsonb(v_mission);
END;
$$;

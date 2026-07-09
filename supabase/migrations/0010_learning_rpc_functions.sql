-- Migration 0010: Learning and Roadmap RPC Functions

-- =========================================================================
-- regenerate_my_roadmap: Regenerate roadmap items based on profession
-- =========================================================================
CREATE OR REPLACE FUNCTION public.regenerate_my_roadmap(p_profession text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_roadmap_id uuid;
  v_profession text;
  v_result jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Get user's profession from profile if not provided
  IF p_profession IS NULL OR p_profession = '' THEN
    SELECT profession INTO v_profession
    FROM identity.profiles
    WHERE id = v_user_id;
  ELSE
    v_profession := lower(trim(p_profession));
  END IF;

  IF v_profession IS NULL OR v_profession = '' THEN
    v_profession := 'dev'; -- default
  END IF;

  -- Ensure roadmap container exists
  INSERT INTO learning.roadmaps (user_id)
  VALUES (v_user_id)
  ON CONFLICT (user_id) DO UPDATE
    SET updated_at = now()
  RETURNING id INTO v_roadmap_id;

  -- Delete existing assigned (non-completed, non-skipped) roadmap items
  DELETE FROM learning.roadmap_items
  WHERE roadmap_id = v_roadmap_id AND status = 'assigned';

  -- Insert new roadmap items based on profession
  IF v_profession = 'pm' THEN
    INSERT INTO learning.roadmap_items (roadmap_id, user_id, title, description, type, status, rationale, expected_delta, dimension, sequence_order)
    VALUES
      (v_roadmap_id, v_user_id, 'Spec Framing & PRD Validation', 'Structure system constraints and extract feature matrices from unstructured customer interviews.', 'challenge', 'assigned', 'Focuses on structuring system constraints and extracting feature matrices from unstructured customer interviews based on PM practices.', 0.15, 'Foundations & Prompting', 1),
      (v_roadmap_id, v_user_id, 'Automated Competitive Audit', 'Chain API calls to parse competitor logs and run structured alignment analysis.', 'challenge', 'assigned', 'Trains you to chain API calls to parse competitor logs and run structured alignment analysis.', 0.20, 'Workflow & Automation', 2),
      (v_roadmap_id, v_user_id, 'Agentic Product Prioritization', 'Evaluate features using multi-criteria reasoning models under strict safety policies.', 'challenge', 'assigned', 'Evaluates features using multi-criteria reasoning models under strict safety policies.', 0.18, 'Judgment & Governance', 3);
  ELSIF v_profession = 'mkt' THEN
    INSERT INTO learning.roadmap_items (roadmap_id, user_id, title, description, type, status, rationale, expected_delta, dimension, sequence_order)
    VALUES
      (v_roadmap_id, v_user_id, 'Copy Variation & Audience Alignment', 'Instruct models with exact customer personas and voice constraints to prevent generic output.', 'challenge', 'assigned', 'Instruct models with exact customer personas and voice constraints to prevent generic output.', 0.15, 'Foundations & Prompting', 1),
      (v_roadmap_id, v_user_id, 'High-Volume Campaign Pipeline', 'Run a batch API script to localize 50 ad copies and audit them automatically.', 'challenge', 'assigned', 'Run a batch API script to localize 50 ad copies and audit them automatically.', 0.20, 'Workflow & Automation', 2),
      (v_roadmap_id, v_user_id, 'Governance & Output Compliance', 'Vet output copies against strict ethical and safety rules before public publishing.', 'challenge', 'assigned', 'Vet output copies against strict ethical and safety rules before public publishing.', 0.18, 'Judgment & Governance', 3);
  ELSE
    -- Developer / Default
    INSERT INTO learning.roadmap_items (roadmap_id, user_id, title, description, type, status, rationale, expected_delta, dimension, sequence_order)
    VALUES
      (v_roadmap_id, v_user_id, 'Structured Schema Extraction', 'Instruct LLMs to extract schema-compliant logs and validate outputs programmatically.', 'challenge', 'assigned', 'Instruct LLMs to extract schema-compliant logs and validate outputs programmatically.', 0.15, 'Foundations & Prompting', 1),
      (v_roadmap_id, v_user_id, 'Multi-Agent API Pipelines', 'Run scripts chaining API requests with local memory, retries, and structured RAG constraints.', 'challenge', 'assigned', 'Run scripts chaining API requests with local memory, retries, and structured RAG constraints.', 0.20, 'Workflow & Automation', 2),
      (v_roadmap_id, v_user_id, 'Critical Code Audit & Safety Gates', 'Enforce input verification and audit generated code for vulnerabilities before deployment.', 'challenge', 'assigned', 'Enforce input verification and audit generated code for vulnerabilities before deployment.', 0.18, 'Judgment & Governance', 3);
  END IF;

  -- Write Outbox Event
  PERFORM public.write_outbox_event(
    'learning',
    'RoadmapGenerated',
    jsonb_build_object(
      'user_id', v_user_id,
      'roadmap_id', v_roadmap_id,
      'profession', v_profession,
      'timestamp', now()
    )
  );

  SELECT jsonb_agg(to_jsonb(ri.*)) INTO v_result
  FROM learning.roadmap_items ri
  WHERE ri.roadmap_id = v_roadmap_id;

  RETURN jsonb_build_object('success', true, 'roadmap_id', v_roadmap_id, 'items', COALESCE(v_result, '[]'::jsonb));
END;
$$;

-- =========================================================================
-- get_or_create_daily_mission: Fetch or create daily mission dynamically
-- =========================================================================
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
  v_mission record;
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

-- =========================================================================
-- complete_mission: Complete daily mission and increment timezone-anchored streak
-- =========================================================================
CREATE OR REPLACE FUNCTION public.complete_mission(p_mission_id uuid, p_timezone text DEFAULT 'UTC')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_mission record;
  v_streak record;
  v_local_today date;
  v_local_yesterday date;
  v_last_streak_date date;
  v_new_current integer := 1;
  v_new_longest integer := 1;
  v_updated_streak jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  v_local_today := (now() AT TIME ZONE p_timezone)::date;
  v_local_yesterday := v_local_today - 1;

  -- Update mission
  UPDATE learning.missions
  SET status = 'completed', completed_at = now()
  WHERE id = p_mission_id AND user_id = v_user_id AND status = 'assigned'
  RETURNING * INTO v_mission;

  -- If not found (could be already completed, which is fine, make it idempotent)
  IF v_mission.id IS NULL THEN
    SELECT * INTO v_mission FROM learning.missions WHERE id = p_mission_id AND user_id = v_user_id;
    IF v_mission.id IS NULL THEN
      RAISE EXCEPTION 'Mission not found';
    END IF;
  END IF;

  -- Retrieve current streak
  SELECT * INTO v_streak FROM learning.streaks WHERE user_id = v_user_id;

  IF v_streak.user_id IS NULL THEN
    -- Insert new streak record
    INSERT INTO learning.streaks (user_id, current, longest, updated_at)
    VALUES (v_user_id, 1, 1, now())
    RETURNING * INTO v_streak;

    PERFORM public.write_outbox_event(
      'learning',
      'StreakStarted',
      jsonb_build_object(
        'user_id', v_user_id,
        'current', 1,
        'timestamp', now()
      )
    );
  ELSE
    -- Analyze last update date in local timezone
    v_last_streak_date := (v_streak.updated_at AT TIME ZONE p_timezone)::date;

    IF v_last_streak_date = v_local_today THEN
      -- Already updated today, keep current streak
      v_new_current := v_streak.current;
      v_new_longest := v_streak.longest;
    ELSIF v_last_streak_date = v_local_yesterday THEN
      -- Continued streak
      v_new_current := v_streak.current + 1;
      v_new_longest := GREATEST(v_streak.longest, v_new_current);
      
      UPDATE learning.streaks
      SET current = v_new_current, longest = v_new_longest, updated_at = now()
      WHERE user_id = v_user_id
      RETURNING * INTO v_streak;

      PERFORM public.write_outbox_event(
        'learning',
        'StreakContinued',
        jsonb_build_object(
          'user_id', v_user_id,
          'current', v_new_current,
          'timestamp', now()
        )
      );
    ELSE
      -- Missed days, reset current streak to 1
      v_new_current := 1;
      v_new_longest := v_streak.longest;

      UPDATE learning.streaks
      SET current = 1, updated_at = now()
      WHERE user_id = v_user_id
      RETURNING * INTO v_streak;

      PERFORM public.write_outbox_event(
        'learning',
        'StreakContinued',
        jsonb_build_object(
          'user_id', v_user_id,
          'current', 1,
          'timestamp', now()
        )
      );
    END IF;
  END IF;

  -- Write MissionCompleted event to outbox
  PERFORM public.write_outbox_event(
    'learning',
    'MissionCompleted',
    jsonb_build_object(
      'user_id', v_user_id,
      'mission_id', p_mission_id,
      'kind', v_mission.kind,
      'completed_at', v_mission.completed_at
    )
  );

  RETURN jsonb_build_object(
    'mission', to_jsonb(v_mission),
    'streak', jsonb_build_object('current', v_streak.current, 'longest', v_streak.longest)
  );
END;
$$;

-- =========================================================================
-- complete_roadmap_item: Complete a roadmap item
-- =========================================================================
CREATE OR REPLACE FUNCTION public.complete_roadmap_item(p_item_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_item record;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  UPDATE learning.roadmap_items
  SET status = 'completed', completed_at = now(), updated_at = now()
  WHERE id = p_item_id AND user_id = v_user_id AND status = 'assigned'
  RETURNING * INTO v_item;

  IF v_item.id IS NULL THEN
    SELECT * INTO v_item FROM learning.roadmap_items WHERE id = p_item_id AND user_id = v_user_id;
    IF v_item.id IS NULL THEN
      RAISE EXCEPTION 'Roadmap item not found';
    END IF;
  END IF;

  -- Write RoadmapItemCompleted event to outbox
  PERFORM public.write_outbox_event(
    'learning',
    'RoadmapItemCompleted',
    jsonb_build_object(
      'user_id', v_user_id,
      'item_id', p_item_id,
      'title', v_item.title,
      'completed_at', v_item.completed_at
    )
  );

  RETURN to_jsonb(v_item);
END;
$$;

-- =========================================================================
-- skip_roadmap_item: Skip a roadmap item
-- =========================================================================
CREATE OR REPLACE FUNCTION public.skip_roadmap_item(p_item_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_item record;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  UPDATE learning.roadmap_items
  SET status = 'skipped', updated_at = now()
  WHERE id = p_item_id AND user_id = v_user_id AND status = 'assigned'
  RETURNING * INTO v_item;

  IF v_item.id IS NULL THEN
    SELECT * INTO v_item FROM learning.roadmap_items WHERE id = p_item_id AND user_id = v_user_id;
    IF v_item.id IS NULL THEN
      RAISE EXCEPTION 'Roadmap item not found';
    END IF;
  END IF;

  -- Write RoadmapItemSkipped event to outbox
  PERFORM public.write_outbox_event(
    'learning',
    'RoadmapItemSkipped',
    jsonb_build_object(
      'user_id', v_user_id,
      'item_id', p_item_id,
      'title', v_item.title,
      'skipped_at', now()
    )
  );

  RETURN to_jsonb(v_item);
END;
$$;

-- =========================================================================
-- get_today_data: Aggregates stats, daily mission, and next roadmap item
-- =========================================================================
CREATE OR REPLACE FUNCTION public.get_today_data(p_timezone text DEFAULT 'UTC')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_streak record;
  v_mission jsonb;
  v_next_item jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- 1. Get streak
  SELECT * INTO v_streak FROM learning.streaks WHERE user_id = v_user_id;
  IF v_streak.user_id IS NULL THEN
    v_streak := ROW(v_user_id, 0, 0, now(), now());
  END IF;

  -- 2. Get or create daily mission
  v_mission := public.get_or_create_daily_mission(NULL, p_timezone);

  -- 3. Get next roadmap item (assigned, first in sequence_order)
  SELECT to_jsonb(ri.*) INTO v_next_item
  FROM learning.roadmap_items ri
  WHERE ri.user_id = v_user_id AND ri.status = 'assigned'
  ORDER BY ri.sequence_order ASC
  LIMIT 1;

  RETURN jsonb_build_object(
    'streak', jsonb_build_object('current', v_streak.current, 'longest', v_streak.longest),
    'focal_mission', v_mission,
    'next_roadmap_item', v_next_item
  );
END;
$$;

-- Grant permissions to authenticated role
GRANT EXECUTE ON FUNCTION public.regenerate_my_roadmap TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_or_create_daily_mission TO authenticated;
GRANT EXECUTE ON FUNCTION public.complete_mission TO authenticated;
GRANT EXECUTE ON FUNCTION public.complete_roadmap_item TO authenticated;
GRANT EXECUTE ON FUNCTION public.skip_roadmap_item TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_today_data TO authenticated;

-- Migration 0013: Fix get_today_data streak bug + add public RPC wrappers
-- Run this in Supabase SQL Editor: https://app.supabase.com/project/cvtgntpxwoduvqrywtfv/editor

-- =========================================================================
-- Fix 1: Bug in get_today_data — v_streak ROW() fallback had no field names
-- Cause: ROW(v_user_id, 0, 0, now(), now()) assigns positional columns only,
--        so v_streak.current fails. Fix: use scalar variables instead.
-- =========================================================================
CREATE OR REPLACE FUNCTION public.get_today_data(p_timezone text DEFAULT 'UTC')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_streak_current integer := 0;
  v_streak_longest integer := 0;
  v_mission jsonb;
  v_next_item jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- 1. Get streak safely using scalar variables (avoids ROW() field-name problem)
  SELECT current, longest INTO v_streak_current, v_streak_longest
  FROM learning.streaks
  WHERE user_id = v_user_id;
  -- If no streak record found, variables stay at their defaults (0)

  -- 2. Get or create daily mission
  v_mission := public.get_or_create_daily_mission(NULL, p_timezone);

  -- 3. Get next roadmap item (assigned, first in sequence_order)
  SELECT to_jsonb(ri.*) INTO v_next_item
  FROM learning.roadmap_items ri
  WHERE ri.user_id = v_user_id AND ri.status = 'assigned'
  ORDER BY ri.sequence_order ASC
  LIMIT 1;

  RETURN jsonb_build_object(
    'streak', jsonb_build_object('current', v_streak_current, 'longest', v_streak_longest),
    'focal_mission', v_mission,
    'next_roadmap_item', v_next_item
  );
END;
$$;

-- =========================================================================
-- Fix 2: Public RPC wrapper for roadmap items
-- (Supabase PostgREST only exposes public + graphql_public schemas)
-- =========================================================================
CREATE OR REPLACE FUNCTION public.get_my_roadmap_items()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_result jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT jsonb_agg(to_jsonb(ri.*) ORDER BY ri.sequence_order ASC) INTO v_result
  FROM learning.roadmap_items ri
  WHERE ri.user_id = v_user_id;

  RETURN COALESCE(v_result, '[]'::jsonb);
END;
$$;

-- =========================================================================
-- Fix 3: Public RPC wrapper for mentor threads
-- =========================================================================
CREATE OR REPLACE FUNCTION public.get_my_mentor_threads()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_result jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT jsonb_agg(
    jsonb_build_object(
      'id', mt.id,
      'title', mt.title,
      'artifact_id', mt.artifact_id,
      'created_at', mt.created_at,
      'updated_at', mt.updated_at
    ) ORDER BY mt.created_at DESC
  ) INTO v_result
  FROM learning.mentor_threads mt
  WHERE mt.user_id = v_user_id;

  RETURN COALESCE(v_result, '[]'::jsonb);
END;
$$;

-- =========================================================================
-- Fix 4: Public RPC wrapper for mentor messages
-- =========================================================================
CREATE OR REPLACE FUNCTION public.get_mentor_messages(p_thread_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_result jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Verify thread ownership
  IF NOT EXISTS (
    SELECT 1 FROM learning.mentor_threads
    WHERE id = p_thread_id AND user_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'Thread not found';
  END IF;

  SELECT jsonb_agg(
    jsonb_build_object(
      'id', mm.id,
      'thread_id', mm.thread_id,
      'sender', mm.sender,
      'content', mm.content,
      'attribution', mm.attribution,
      'created_at', mm.created_at
    ) ORDER BY mm.created_at ASC
  ) INTO v_result
  FROM learning.mentor_messages mm
  WHERE mm.thread_id = p_thread_id;

  RETURN COALESCE(v_result, '[]'::jsonb);
END;
$$;

-- =========================================================================
-- Fix 5: Public RPC to create a mentor thread
-- =========================================================================
CREATE OR REPLACE FUNCTION public.create_mentor_thread(
  p_title text,
  p_artifact_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_thread learning.mentor_threads;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO learning.mentor_threads (user_id, title, artifact_id)
  VALUES (v_user_id, p_title, p_artifact_id)
  RETURNING * INTO v_thread;

  RETURN jsonb_build_object(
    'id', v_thread.id,
    'title', v_thread.title,
    'artifact_id', v_thread.artifact_id,
    'created_at', v_thread.created_at,
    'updated_at', v_thread.updated_at
  );
END;
$$;

-- =========================================================================
-- Fix 6: Public RPC to add a mentor message
-- =========================================================================
CREATE OR REPLACE FUNCTION public.add_mentor_message(
  p_thread_id uuid,
  p_sender text,
  p_content text,
  p_attribution text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_msg learning.mentor_messages;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Verify thread ownership
  IF NOT EXISTS (
    SELECT 1 FROM learning.mentor_threads
    WHERE id = p_thread_id AND user_id = v_user_id
  ) THEN
    RAISE EXCEPTION 'Thread not found';
  END IF;

  IF p_sender NOT IN ('user', 'mentor') THEN
    RAISE EXCEPTION 'Invalid sender value';
  END IF;

  INSERT INTO learning.mentor_messages (thread_id, user_id, sender, content, attribution)
  VALUES (p_thread_id, v_user_id, p_sender, p_content, p_attribution)
  RETURNING * INTO v_msg;

  -- Touch thread updated_at
  UPDATE learning.mentor_threads
  SET updated_at = now()
  WHERE id = p_thread_id;

  RETURN jsonb_build_object(
    'id', v_msg.id,
    'thread_id', v_msg.thread_id,
    'sender', v_msg.sender,
    'content', v_msg.content,
    'attribution', v_msg.attribution,
    'created_at', v_msg.created_at
  );
END;
$$;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION public.get_today_data TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_roadmap_items TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_mentor_threads TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_mentor_messages TO authenticated;
GRANT EXECUTE ON FUNCTION public.create_mentor_thread TO authenticated;
GRANT EXECUTE ON FUNCTION public.add_mentor_message TO authenticated;

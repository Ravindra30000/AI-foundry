-- Migration 0014: Fix complete_mission record rowtype plpgsql bug
-- Resolves "record v_streak has no field user_id" exception for first-time missions.

CREATE OR REPLACE FUNCTION public.complete_mission(p_mission_id uuid, p_timezone text DEFAULT 'UTC')
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = learning, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_mission learning.missions;
  v_streak learning.streaks;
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

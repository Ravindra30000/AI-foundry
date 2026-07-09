-- Migration 0006: Public RPC functions for cross-schema mutations
-- 
-- Supabase PostgREST only allows mutations on schemas listed in its
-- "db-schemas" config. Rather than require a dashboard config change,
-- we expose SECURITY DEFINER functions in the public schema that
-- internally write to identity/readiness schemas.
-- All functions verify auth.uid() themselves — no client authority.

-- =========================================================================
-- update_my_profile: PATCH /api/me handler
-- =========================================================================
CREATE OR REPLACE FUNCTION public.update_my_profile(
  p_handle          text      DEFAULT NULL,
  p_display_name    text      DEFAULT NULL,
  p_profession      text      DEFAULT NULL,
  p_role_seniority  text      DEFAULT NULL,
  p_experience      text      DEFAULT NULL,
  p_tools           text[]    DEFAULT NULL,
  p_goals           text[]    DEFAULT NULL,
  p_onboarding_step text      DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = identity, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_result  jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Validate onboarding_step if provided
  IF p_onboarding_step IS NOT NULL AND
     p_onboarding_step NOT IN ('profession','profile','consent','completed') THEN
    RAISE EXCEPTION 'Invalid onboarding step: %', p_onboarding_step;
  END IF;

  UPDATE identity.profiles
  SET
    handle          = COALESCE(p_handle,          handle),
    display_name    = COALESCE(p_display_name,    display_name),
    profession      = COALESCE(p_profession,      profession),
    role_seniority  = COALESCE(p_role_seniority,  role_seniority),
    experience      = COALESCE(p_experience,      experience),
    tools           = COALESCE(p_tools,           tools),
    goals           = COALESCE(p_goals,           goals),
    onboarding_step = COALESCE(p_onboarding_step, onboarding_step)
  WHERE id = v_user_id
  RETURNING to_jsonb(identity.profiles.*) INTO v_result;

  IF v_result IS NULL THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  RETURN v_result;
END;
$$;

-- =========================================================================
-- insert_consent_record: POST /api/me/consent handler
-- =========================================================================
CREATE OR REPLACE FUNCTION public.insert_consent_record(
  p_scope   text,
  p_version integer,
  p_granted boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = identity, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_result  jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO identity.consent_records (user_id, scope, version, granted)
  VALUES (v_user_id, p_scope, p_version, p_granted)
  RETURNING to_jsonb(identity.consent_records.*) INTO v_result;

  RETURN v_result;
END;
$$;

-- =========================================================================
-- write_outbox_event: internal helper used by API routes
-- =========================================================================
CREATE OR REPLACE FUNCTION public.write_outbox_event(
  p_aggregate text,
  p_type      text,
  p_payload   jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = readiness, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  INSERT INTO readiness.outbox (user_id, aggregate, type, payload)
  VALUES (v_user_id, p_aggregate, p_type, p_payload);
END;
$$;

-- =========================================================================
-- check_handle_available: GET /api/me/check-handle handler
-- =========================================================================
CREATE OR REPLACE FUNCTION public.check_handle_available(p_handle text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = identity, public
AS $$
DECLARE
  v_user_id  uuid := auth.uid();
  v_owner_id uuid;
BEGIN
  SELECT id INTO v_owner_id
  FROM identity.profiles
  WHERE handle = lower(trim(p_handle));

  -- Available if no owner, or the owner is the current user
  RETURN (v_owner_id IS NULL OR v_owner_id = v_user_id);
END;
$$;

-- Grant execute to authenticated role
GRANT EXECUTE ON FUNCTION public.update_my_profile    TO authenticated;
GRANT EXECUTE ON FUNCTION public.insert_consent_record TO authenticated;
GRANT EXECUTE ON FUNCTION public.write_outbox_event    TO authenticated;
GRANT EXECUTE ON FUNCTION public.check_handle_available TO authenticated;

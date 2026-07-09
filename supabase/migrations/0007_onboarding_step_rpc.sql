-- Migration 0007: RPC helper for middleware onboarding step check
-- Middleware cannot use .schema('identity') SELECT reliably.
-- This public-schema function lets the middleware call .rpc() instead.

CREATE OR REPLACE FUNCTION public.get_my_onboarding_step()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = identity, public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_step    text;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN 'profession';
  END IF;

  SELECT onboarding_step INTO v_step
  FROM identity.profiles
  WHERE id = v_user_id;

  RETURN COALESCE(v_step, 'profession');
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_my_onboarding_step TO authenticated;

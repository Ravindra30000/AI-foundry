-- Migration 0011: Public RPC to get the authenticated user's profile
CREATE OR REPLACE FUNCTION public.get_my_profile()
RETURNS TABLE (
  id uuid,
  handle text,
  profession text,
  display_name text,
  role_seniority text,
  experience text,
  tools text[],
  goals text[],
  onboarding_step text,
  created_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = identity, public
AS $$
BEGIN
  RETURN QUERY
  SELECT p.id, p.handle, p.profession, p.display_name, p.role_seniority, p.experience, p.tools, p.goals, p.onboarding_step, p.created_at
  FROM identity.profiles p
  WHERE p.id = auth.uid();
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_my_profile TO authenticated;
